import { httpStatus } from '../helpers/httpStatus.utils';
import { Result } from '../helpers/result.helpers';
import { AppError } from '../helpers/http.helpers';
import { triageRepository } from '../repositories/triage.repository';
import { encounterRepository } from '../repositories/encounter.repository';
import { encounterService } from './encounter.service';
import { Encounter, IEncounter } from '../models/encounter.model';
import { ITriage } from '../models/triage.model';
import { RecordTriageDto } from '../dtos/triage.dto';
import { EncounterStatus, PaymentStatus } from '../types/enums';

class TriageService {
  /**
   * Nurse records vitals + complaints. Gated on the consultation fee
   * being paid at reception. Moves the encounter into the doctor's queue.
   */
  async record(data: RecordTriageDto, nurseId: string): Promise<Result<ITriage>> {
    const gate = await encounterService.requirePaidEncounter(data.encounter);
    if (gate.err || !gate.value) return Result.error(gate.err || new Error('Encounter check failed'));
    const encounter = gate.value;

    if (encounter.status !== EncounterStatus.REGISTERED && encounter.status !== EncounterStatus.IN_TRIAGE) {
      return Result.error(new AppError(`Encounter is already past triage (status: ${encounter.status})`));
    }

    const vitals = { ...data.vitals };
    if (vitals.weight && vitals.height) {
      const heightMeters = vitals.height / 100;
      vitals.bmi = Math.round((vitals.weight / (heightMeters * heightMeters)) * 10) / 10;
    }

    const created = await triageRepository.create({
      encounter: data.encounter,
      patient: encounter.patient,
      vitals,
      complaints: data.complaints,
      priority: data.priority,
      notes: data.notes,
      nurse: nurseId
    });
    if (created.err || !created.value) {
      return Result.error(created.err || new Error('Failed to record triage'));
    }

    await encounterRepository.updateById(data.encounter, { status: EncounterStatus.AWAITING_CONSULTATION });

    return Result.value(created.value);
  }

  /** Patients who have paid the consultation fee and are waiting for vitals. */
  async queue(): Promise<Result<IEncounter[]>> {
    try {
      const encounters = await Encounter.find({
        status: EncounterStatus.REGISTERED,
        consultationPaymentStatus: { $in: [PaymentStatus.PAID, PaymentStatus.WAIVED] }
      })
        .sort({ startedAt: 1 })
        .populate('patient', 'hospitalNumber firstName lastName gender dateOfBirth')
        .exec();
      return Result.value(encounters);
    } catch (error) {
      return Result.error(error as Error);
    }
  }

  async getForEncounter(encounterId: string): Promise<Result<ITriage>> {
    const found = await triageRepository.findOne({ encounter: encounterId } as any);
    if (found.err) return Result.error(found.err);
    if (!found.value) return Result.error(new AppError('No triage record for this encounter', httpStatus.notFound));
    return Result.value(found.value);
  }
}

export const triageService = new TriageService();
