import Joi from 'joi';
import { TriagePriority } from '../types/enums';
import { objectId } from '../helpers/http.helpers';
import { IVitals } from '../models/triage.model';

export interface RecordTriageDto {
  encounter: string;
  vitals: IVitals;
  complaints: string;
  priority?: TriagePriority;
  notes?: string;
}

export const vitalsSchema = Joi.object<IVitals>({
  temperature: Joi.number().min(25).max(45),
  bloodPressureSystolic: Joi.number().min(40).max(300),
  bloodPressureDiastolic: Joi.number().min(20).max(200),
  pulseRate: Joi.number().min(20).max(250),
  respiratoryRate: Joi.number().min(4).max(80),
  oxygenSaturation: Joi.number().min(0).max(100),
  weight: Joi.number().min(0.5).max(500),
  height: Joi.number().min(20).max(280)
}).min(1);

export const recordTriageSchema = Joi.object<RecordTriageDto>({
  encounter: objectId.required(),
  vitals: vitalsSchema.required(),
  complaints: Joi.string().trim().required(),
  priority: Joi.string().valid(...Object.values(TriagePriority)),
  notes: Joi.string().trim()
});
