import { httpStatus } from '../helpers/httpStatus.utils';
import { Result } from '../helpers/result.helpers';
import { AppError } from '../helpers/http.helpers';
import { consultationRepository } from '../repositories/consultation.repository';
import { encounterRepository } from '../repositories/encounter.repository';
import { encounterService } from './encounter.service';
import { Encounter, IEncounter } from '../models/encounter.model';
import { IConsultation } from '../models/consultation.model';
import { CreateConsultationDto, UpdateConsultationDto } from '../dtos/consultation.dto';
import { ConsultationOutcome, EncounterStatus } from '../types/enums';

// Where the encounter goes when the doctor records an outcome
const OUTCOME_TO_ENCOUNTER_STATUS: Record<ConsultationOutcome, EncounterStatus> = {
  [ConsultationOutcome.DISCHARGED_HOME]: EncounterStatus.DISCHARGED,
  [ConsultationOutcome.ADMITTED]: EncounterStatus.ADMITTED,
  [ConsultationOutcome.REFERRED]: EncounterStatus.DISCHARGED,
  [ConsultationOutcome.FOLLOW_UP]: EncounterStatus.DISCHARGED,
  [ConsultationOutcome.AWAITING_RESULTS]: EncounterStatus.AWAITING_RESULTS
};

class ConsultationService {
  /** Doctor calls the patient in. Requires triage done (encounter awaiting consultation). */
  async create(data: CreateConsultationDto, doctorId: string): Promise<Result<IConsultation>> {
    const gate = await encounterService.requirePaidEncounter(data.encounter);
    if (gate.err || !gate.value) return Result.error(gate.err || new Error('Encounter check failed'));
    const encounter = gate.value;

    if (encounter.status !== EncounterStatus.AWAITING_CONSULTATION && encounter.status !== EncounterStatus.AWAITING_RESULTS) {
      return Result.error(new AppError(`Patient is not ready for consultation (status: ${encounter.status})`));
    }

    const created = await consultationRepository.create({
      ...data,
      patient: encounter.patient,
      doctor: doctorId
    });
    if (created.err || !created.value) {
      return Result.error(created.err || new Error('Failed to create consultation'));
    }

    await encounterRepository.updateById(data.encounter, {
      status: EncounterStatus.IN_CONSULTATION,
      attendingDoctor: doctorId
    });

    return Result.value(created.value);
  }

  /** Doctor updates findings/diagnoses; recording an outcome moves the encounter on. */
  async update(id: string, data: UpdateConsultationDto): Promise<Result<IConsultation>> {
    const updated = await consultationRepository.updateById(id, data);
    if (updated.err) return Result.error(updated.err);
    if (!updated.value) return Result.error(new AppError('Consultation not found', httpStatus.notFound));

    if (data.outcome) {
      await encounterRepository.updateById(String(updated.value.encounter), {
        status: OUTCOME_TO_ENCOUNTER_STATUS[data.outcome]
      });
    }

    return Result.value(updated.value);
  }

  /** Triaged patients waiting to be called in. */
  async queue(): Promise<Result<IEncounter[]>> {
    try {
      const encounters = await Encounter.find({ status: EncounterStatus.AWAITING_CONSULTATION })
        .sort({ startedAt: 1 })
        .populate('patient', 'hospitalNumber firstName lastName gender dateOfBirth allergies bloodGroup')
        .exec();
      return Result.value(encounters);
    } catch (error) {
      return Result.error(error as Error);
    }
  }

  async getById(id: string): Promise<Result<IConsultation>> {
    const found = await consultationRepository.findById(id);
    if (found.err) return Result.error(found.err);
    if (!found.value) return Result.error(new AppError('Consultation not found', httpStatus.notFound));
    return Result.value(found.value);
  }

  async listForEncounter(encounterId: string): Promise<Result<IConsultation[]>> {
    return consultationRepository.findAll({ encounter: encounterId } as any);
  }
}

export const consultationService = new ConsultationService();
