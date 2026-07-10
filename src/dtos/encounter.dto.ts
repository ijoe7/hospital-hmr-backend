import Joi from 'joi';
import { EncounterType, EncounterStatus } from '../types/enums';
import { objectId } from '../helpers/http.helpers';

export interface OpenEncounterDto {
  patient: string;
  type?: EncounterType;
  department?: string;
  consultationFee: number;
}

export const openEncounterSchema = Joi.object<OpenEncounterDto>({
  patient: objectId.required(),
  type: Joi.string().valid(...Object.values(EncounterType)),
  department: Joi.string().trim(),
  consultationFee: Joi.number().min(0).required()
});

export interface UpdateEncounterStatusDto {
  status: EncounterStatus;
}

export const updateEncounterStatusSchema = Joi.object<UpdateEncounterStatusDto>({
  status: Joi.string().valid(...Object.values(EncounterStatus)).required()
});
