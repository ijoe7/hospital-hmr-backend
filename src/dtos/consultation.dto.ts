import Joi from 'joi';
import { ConsultationOutcome } from '../types/enums';
import { objectId } from '../helpers/http.helpers';

export interface CreateConsultationDto {
  encounter: string;
  presentingComplaints: string;
  historyOfPresentingIllness?: string;
  pastMedicalHistory?: string;
  examinationFindings?: string;
  diagnoses?: { code?: string; description: string; type?: 'provisional' | 'final' }[];
  plan?: string;
}

const diagnosisSchema = Joi.object({
  code: Joi.string().trim(),
  description: Joi.string().trim().required(),
  type: Joi.string().valid('provisional', 'final')
});

export const createConsultationSchema = Joi.object<CreateConsultationDto>({
  encounter: objectId.required(),
  presentingComplaints: Joi.string().trim().required(),
  historyOfPresentingIllness: Joi.string().trim(),
  pastMedicalHistory: Joi.string().trim(),
  examinationFindings: Joi.string().trim(),
  diagnoses: Joi.array().items(diagnosisSchema),
  plan: Joi.string().trim()
});

export interface UpdateConsultationDto {
  presentingComplaints?: string;
  historyOfPresentingIllness?: string;
  pastMedicalHistory?: string;
  examinationFindings?: string;
  diagnoses?: { code?: string; description: string; type?: 'provisional' | 'final' }[];
  plan?: string;
  outcome?: ConsultationOutcome;
}

export const updateConsultationSchema = Joi.object<UpdateConsultationDto>({
  presentingComplaints: Joi.string().trim(),
  historyOfPresentingIllness: Joi.string().trim(),
  pastMedicalHistory: Joi.string().trim(),
  examinationFindings: Joi.string().trim(),
  diagnoses: Joi.array().items(diagnosisSchema),
  plan: Joi.string().trim(),
  outcome: Joi.string().valid(...Object.values(ConsultationOutcome))
}).min(1);
