import Joi from 'joi';
import { OrderPriority, ResultFlag } from '../types/enums';
import { objectId } from '../helpers/http.helpers';

export interface CreateLabOrderDto {
  encounter: string;
  tests: { testName: string; testCode?: string; specimenType?: string; price: number }[];
  priority?: OrderPriority;
  clinicalNotes?: string;
}

export const createLabOrderSchema = Joi.object<CreateLabOrderDto>({
  encounter: objectId.required(),
  tests: Joi.array().items(
    Joi.object({
      testName: Joi.string().trim().required(),
      testCode: Joi.string().trim(),
      specimenType: Joi.string().trim(),
      price: Joi.number().min(0).required()
    })
  ).min(1).required(),
  priority: Joi.string().valid(...Object.values(OrderPriority)),
  clinicalNotes: Joi.string().trim()
});

export interface EnterLabResultDto {
  results: { testName: string; value: string; unit?: string; referenceRange?: string; flag?: ResultFlag }[];
  comments?: string;
}

export const enterLabResultSchema = Joi.object<EnterLabResultDto>({
  results: Joi.array().items(
    Joi.object({
      testName: Joi.string().trim().required(),
      value: Joi.string().trim().required(),
      unit: Joi.string().trim(),
      referenceRange: Joi.string().trim(),
      flag: Joi.string().valid(...Object.values(ResultFlag))
    })
  ).min(1).required(),
  comments: Joi.string().trim()
});
