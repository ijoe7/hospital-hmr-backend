import { httpStatus } from '../helpers/httpStatus.utils';
import { Result } from '../helpers/result.helpers';
import { AppError } from '../helpers/http.helpers';
import { parsePagination, PaginatedResult } from '../helpers/pagination.helper';
import { labOrderRepository, labResultRepository } from '../repositories/lab.repository';
import { billingService } from './billing.service';
import { ILabOrder } from '../models/labOrder.model';
import { ILabResult } from '../models/labResult.model';
import { encounterRepository } from '../repositories/encounter.repository';
import { CreateLabOrderDto, EnterLabResultDto } from '../dtos/lab.dto';
import { EncounterType, InvoiceItemCategory, LabOrderStatus, PaymentStatus } from '../types/enums';

class LabService {
  /**
   * Doctor orders tests. The invoice ("the lab form") is created
   * immediately — the patient pays it at reception before the lab
   * will collect a sample.
   */
  async createOrder(data: CreateLabOrderDto, doctorId: string): Promise<Result<ILabOrder>> {
    const encounter = await encounterRepository.findById(data.encounter);
    if (encounter.err) return Result.error(encounter.err);
    if (!encounter.value) return Result.error(new AppError('Encounter not found', httpStatus.notFound));

    const created = await labOrderRepository.create({
      encounter: data.encounter,
      patient: encounter.value.patient,
      orderedBy: doctorId,
      tests: data.tests,
      priority: data.priority,
      clinicalNotes: data.clinicalNotes
    });
    if (created.err || !created.value) {
      return Result.error(created.err || new Error('Failed to create lab order'));
    }
    const order = created.value;

    const invoice = await billingService.createInvoice(
      {
        patient: String(encounter.value.patient),
        encounter: data.encounter,
        items: data.tests.map((test) => ({
          description: `Lab test: ${test.testName}`,
          category: InvoiceItemCategory.LABORATORY,
          sourceRef: String(order._id),
          unitPrice: test.price
        }))
      },
      doctorId
    );
    if (invoice.err || !invoice.value) {
      return Result.error(invoice.err || new Error('Failed to create lab invoice'));
    }

    const linked = await labOrderRepository.updateById(String(order._id), { invoice: invoice.value._id });
    if (linked.err || !linked.value) {
      return Result.error(linked.err || new Error('Failed to link invoice to lab order'));
    }

    return Result.value(linked.value);
  }

  async listOrders(query: Record<string, any>): Promise<Result<PaginatedResult<ILabOrder>>> {
    const filter: Record<string, any> = {};
    if (query.status) filter.status = query.status;
    if (query.patient) filter.patient = query.patient;
    if (query.encounter) filter.encounter = query.encounter;
    return labOrderRepository.paginate(filter, parsePagination(query));
  }

  async getOrder(id: string): Promise<Result<{ order: ILabOrder; result: ILabResult | null }>> {
    const found = await labOrderRepository.findById(id);
    if (found.err) return Result.error(found.err);
    if (!found.value) return Result.error(new AppError('Lab order not found', httpStatus.notFound));

    const labResult = await labResultRepository.findOne({ labOrder: found.value._id } as any);
    if (labResult.err) return Result.error(labResult.err);

    return Result.value({ order: found.value, result: labResult.value ?? null });
  }

  /** Payment gate: no sample until the invoice is settled at reception. */
  async collectSample(orderId: string, staffId: string): Promise<Result<ILabOrder>> {
    const found = await labOrderRepository.findById(orderId);
    if (found.err) return Result.error(found.err);
    const order = found.value;
    if (!order) return Result.error(new AppError('Lab order not found', httpStatus.notFound));

    const preSampleStatuses = [LabOrderStatus.ORDERED, LabOrderStatus.AWAITING_PAYMENT, LabOrderStatus.PAID];
    if (!preSampleStatuses.includes(order.status)) {
      return Result.error(new AppError(`Cannot collect sample for order in status: ${order.status}`));
    }
    if (order.paymentStatus === PaymentStatus.PENDING) {
      // Emergency visits are treated first and billed at exit
      const encounter = await encounterRepository.findById(String(order.encounter));
      if (encounter.err) return Result.error(encounter.err);
      if (encounter.value?.type !== EncounterType.EMERGENCY) {
        return Result.error(new AppError('Lab tests have not been paid for. Patient should pay at the reception.', httpStatus.paymentRequired));
      }
    }

    const updated = await labOrderRepository.updateById(orderId, {
      status: LabOrderStatus.SAMPLE_COLLECTED,
      sampleCollectedBy: staffId,
      sampleCollectedAt: new Date()
    });
    if (updated.err || !updated.value) {
      return Result.error(updated.err || new Error('Failed to update lab order'));
    }
    return Result.value(updated.value);
  }

  async enterResult(orderId: string, data: EnterLabResultDto, staffId: string): Promise<Result<ILabResult>> {
    const found = await labOrderRepository.findById(orderId);
    if (found.err) return Result.error(found.err);
    const order = found.value;
    if (!order) return Result.error(new AppError('Lab order not found', httpStatus.notFound));

    if (order.status !== LabOrderStatus.SAMPLE_COLLECTED && order.status !== LabOrderStatus.IN_PROGRESS) {
      return Result.error(new AppError(`Cannot enter results for order in status: ${order.status}`));
    }

    const existing = await labResultRepository.findOne({ labOrder: order._id } as any);
    if (existing.err) return Result.error(existing.err);
    if (existing.value) return Result.error(new AppError('Results already entered for this order', httpStatus.conflict));

    const created = await labResultRepository.create({
      labOrder: order._id,
      patient: order.patient,
      results: data.results,
      comments: data.comments,
      enteredBy: staffId
    });
    if (created.err || !created.value) {
      return Result.error(created.err || new Error('Failed to enter results'));
    }

    await labOrderRepository.updateById(orderId, { status: LabOrderStatus.RESULT_ENTERED });

    return Result.value(created.value);
  }

  /**
   * Senior lab scientist validates the result — this is the "sealed
   * result" moment: the doctor is flagged that it is ready for review.
   */
  async validateResult(resultId: string, staffId: string): Promise<Result<ILabResult>> {
    const found = await labResultRepository.findById(resultId);
    if (found.err) return Result.error(found.err);
    const labResult = found.value;
    if (!labResult) return Result.error(new AppError('Lab result not found', httpStatus.notFound));
    if (labResult.validatedBy) return Result.error(new AppError('Result already validated', httpStatus.conflict));

    const updated = await labResultRepository.updateById(resultId, {
      validatedBy: staffId,
      validatedAt: new Date(),
      doctorNotified: true
    });
    if (updated.err || !updated.value) {
      return Result.error(updated.err || new Error('Failed to validate result'));
    }

    await labOrderRepository.updateById(String(labResult.labOrder), { status: LabOrderStatus.VALIDATED });

    return Result.value(updated.value);
  }

  /** Doctor "unseals" and reviews the result. */
  async reviewResult(resultId: string, doctorId: string): Promise<Result<ILabResult>> {
    const found = await labResultRepository.findById(resultId);
    if (found.err) return Result.error(found.err);
    const labResult = found.value;
    if (!labResult) return Result.error(new AppError('Lab result not found', httpStatus.notFound));
    if (!labResult.validatedBy) return Result.error(new AppError('Result has not been validated by the lab yet'));

    const updated = await labResultRepository.updateById(resultId, {
      reviewedBy: doctorId,
      reviewedAt: new Date()
    });
    if (updated.err || !updated.value) {
      return Result.error(updated.err || new Error('Failed to review result'));
    }

    await labOrderRepository.updateById(String(labResult.labOrder), { status: LabOrderStatus.REVIEWED });

    return Result.value(updated.value);
  }

  /** Validated results the doctor hasn't reviewed yet (the doctor's alert list). */
  async pendingReview(): Promise<Result<ILabResult[]>> {
    return labResultRepository.findAll({ doctorNotified: true, reviewedBy: { $exists: false } } as any);
  }
}

export const labService = new LabService();
