import { httpStatus } from '../helpers/httpStatus.utils';
import { Result } from '../helpers/result.helpers';
import { AppError } from '../helpers/http.helpers';
import { parsePagination, PaginatedResult } from '../helpers/pagination.helper';
import { encounterRepository } from '../repositories/encounter.repository';
import { patientRepository } from '../repositories/patient.repository';
import { billingService } from './billing.service';
import { Encounter, IEncounter } from '../models/encounter.model';
import { IInvoice } from '../models/invoice.model';
import { OpenEncounterDto } from '../dtos/encounter.dto';
import { EncounterStatus, EncounterType, InvoiceItemCategory, PaymentStatus } from '../types/enums';

class EncounterService {
  /**
   * Front desk opens a visit: creates the Encounter (the patient's
   * "file" for the day) and the consultation-fee invoice the patient
   * pays at reception before seeing the nurse/doctor.
   */
  async open(data: OpenEncounterDto, staffId: string): Promise<Result<{ encounter: IEncounter; invoice: IInvoice }>> {
    const patient = await patientRepository.findById(data.patient);
    if (patient.err) return Result.error(patient.err);
    if (!patient.value) return Result.error(new AppError('Patient not found', httpStatus.notFound));

    const openStatuses = [
      EncounterStatus.REGISTERED,
      EncounterStatus.IN_TRIAGE,
      EncounterStatus.AWAITING_CONSULTATION,
      EncounterStatus.IN_CONSULTATION,
      EncounterStatus.AWAITING_RESULTS
    ];
    const existing = await encounterRepository.findOne({ patient: data.patient, status: { $in: openStatuses } } as any);
    if (existing.err) return Result.error(existing.err);
    if (existing.value) {
      return Result.error(new AppError('Patient already has an open encounter', httpStatus.conflict));
    }

    const created = await encounterRepository.create({
      patient: data.patient,
      type: data.type,
      department: data.department,
      createdBy: staffId
    });
    if (created.err || !created.value) {
      return Result.error(created.err || new Error('Failed to open encounter'));
    }
    const encounter = created.value;

    const invoice = await billingService.createInvoice(
      {
        patient: data.patient,
        encounter: String(encounter._id),
        items: [
          {
            description: 'Consultation fee',
            category: InvoiceItemCategory.CONSULTATION,
            sourceRef: String(encounter._id),
            unitPrice: data.consultationFee
          }
        ]
      },
      staffId
    );
    if (invoice.err || !invoice.value) {
      return Result.error(invoice.err || new Error('Failed to create consultation invoice'));
    }

    const linked = await encounterRepository.updateById(String(encounter._id), { invoice: invoice.value._id });
    if (linked.err || !linked.value) {
      return Result.error(linked.err || new Error('Failed to link invoice to encounter'));
    }

    return Result.value({ encounter: linked.value, invoice: invoice.value });
  }

  async getById(id: string): Promise<Result<IEncounter>> {
    try {
      const encounter = await Encounter.findById(id)
        .populate('patient', 'hospitalNumber firstName lastName gender dateOfBirth phone allergies bloodGroup')
        .populate('attendingDoctor', 'firstName lastName role')
        .exec();
      if (!encounter) return Result.error(new AppError('Encounter not found', httpStatus.notFound));
      return Result.value(encounter);
    } catch (error) {
      return Result.error(error as Error);
    }
  }

  async list(query: Record<string, any>): Promise<Result<PaginatedResult<IEncounter>>> {
    const filter: Record<string, any> = {};
    if (query.patient) filter.patient = query.patient;
    if (query.status) filter.status = query.status;
    return encounterRepository.paginate(filter, parsePagination(query));
  }

  /**
   * Admin correction tool — validated so a correction can never put the
   * visit into a state that breaks the flow:
   *  - closed/cancelled encounters are terminal
   *  - 'closed' must go through close() so billing clearance applies
   *  - statuses past registration require the consultation fee to be
   *    settled (except emergency treat-first visits)
   */
  async updateStatus(id: string, status: EncounterStatus): Promise<Result<IEncounter>> {
    const found = await encounterRepository.findById(id);
    if (found.err) return Result.error(found.err);
    const encounter = found.value;
    if (!encounter) return Result.error(new AppError('Encounter not found', httpStatus.notFound));

    if (encounter.status === EncounterStatus.CLOSED || encounter.status === EncounterStatus.CANCELLED) {
      return Result.error(new AppError(`Encounter is ${encounter.status} and can no longer be modified`, httpStatus.conflict));
    }
    if (status === EncounterStatus.CLOSED) {
      return Result.error(new AppError('Use POST /api/encounters/:id/close — billing clearance applies before closing'));
    }

    const requiresSettledConsultation = [
      EncounterStatus.IN_TRIAGE,
      EncounterStatus.AWAITING_CONSULTATION,
      EncounterStatus.IN_CONSULTATION,
      EncounterStatus.AWAITING_RESULTS,
      EncounterStatus.ADMITTED,
      EncounterStatus.DISCHARGED
    ];
    if (
      requiresSettledConsultation.includes(status) &&
      encounter.type !== EncounterType.EMERGENCY &&
      encounter.consultationPaymentStatus === PaymentStatus.PENDING
    ) {
      return Result.error(new AppError(
        `Cannot move encounter to '${status}' — the consultation fee has not been paid or waived`,
        httpStatus.paymentRequired
      ));
    }

    const updated = await encounterRepository.updateById(id, { status });
    if (updated.err || !updated.value) {
      return Result.error(updated.err || new Error('Failed to update encounter status'));
    }
    return Result.value(updated.value);
  }

  /**
   * Billing clearance: a visit cannot be closed while it has unpaid
   * invoices — the patient settles (or the cashier waives) at the exit
   * desk. This is what makes the emergency treat-first flow safe.
   */
  async close(id: string): Promise<Result<IEncounter>> {
    const found = await encounterRepository.findById(id);
    if (found.err) return Result.error(found.err);
    if (!found.value) return Result.error(new AppError('Encounter not found', httpStatus.notFound));

    const unpaid = await billingService.unpaidForEncounter(id);
    if (unpaid.err || !unpaid.value) return Result.error(unpaid.err || new Error('Failed to check billing clearance'));
    if (unpaid.value.count > 0) {
      return Result.error(new AppError(
        `Billing not cleared — ${unpaid.value.count} unpaid invoice(s) with outstanding balance of ${unpaid.value.totalBalance}. Collect payment or waive at the cashier before closing.`,
        httpStatus.conflict
      ));
    }

    const updated = await encounterRepository.updateById(id, {
      status: EncounterStatus.CLOSED,
      closedAt: new Date()
    });
    if (updated.err || !updated.value) {
      return Result.error(updated.err || new Error('Failed to close encounter'));
    }
    return Result.value(updated.value);
  }

  /** Shared gate used by triage/consultation: encounter must exist and consultation must be paid. */
  async requirePaidEncounter(encounterId: string): Promise<Result<IEncounter>> {
    const found = await encounterRepository.findById(encounterId);
    if (found.err) return Result.error(found.err);
    const encounter = found.value;
    if (!encounter) return Result.error(new AppError('Encounter not found', httpStatus.notFound));
    if (encounter.status === EncounterStatus.CLOSED || encounter.status === EncounterStatus.CANCELLED) {
      return Result.error(new AppError('Encounter is closed'));
    }
    // Emergencies are treated first and billed at exit — care is never
    // gated on payment (National Health Act: emergency treatment cannot
    // be refused). Invoices still accrue and must be settled or waived
    // before the encounter can be closed.
    if (encounter.type === EncounterType.EMERGENCY) {
      return Result.value(encounter);
    }
    if (encounter.consultationPaymentStatus === PaymentStatus.PENDING) {
      return Result.error(new AppError('Consultation fee has not been paid. Patient should pay at the reception.', httpStatus.paymentRequired));
    }
    return Result.value(encounter);
  }
}

export const encounterService = new EncounterService();
