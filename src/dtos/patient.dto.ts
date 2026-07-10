import Joi from 'joi';
import { Gender, BloodGroup } from '../types/enums';

export interface RegisterPatientDto {
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth: Date;
  gender: Gender;
  phone: string;
  email?: string;
  address: string;
  maritalStatus?: string;
  occupation?: string;
  nextOfKin?: { name: string; relationship: string; phone: string; address?: string };
  bloodGroup?: BloodGroup;
  genotype?: string;
  allergies?: string[];
  insurance?: { hasInsurance: boolean; provider?: string; hmoName?: string; policyNumber?: string; plan?: string; expiryDate?: Date };
}

const nextOfKinSchema = Joi.object({
  name: Joi.string().trim().required(),
  relationship: Joi.string().trim().required(),
  phone: Joi.string().trim().required(),
  address: Joi.string().trim()
});

const insuranceSchema = Joi.object({
  hasInsurance: Joi.boolean().required(),
  provider: Joi.string().trim(),
  hmoName: Joi.string().trim(),
  policyNumber: Joi.string().trim(),
  plan: Joi.string().trim(),
  expiryDate: Joi.date()
});

export const registerPatientSchema = Joi.object<RegisterPatientDto>({
  firstName: Joi.string().trim().required(),
  lastName: Joi.string().trim().required(),
  middleName: Joi.string().trim(),
  dateOfBirth: Joi.date().max('now').required(),
  gender: Joi.string().valid(...Object.values(Gender)).required(),
  phone: Joi.string().trim().required(),
  email: Joi.string().email(),
  address: Joi.string().trim().required(),
  maritalStatus: Joi.string().trim(),
  occupation: Joi.string().trim(),
  nextOfKin: nextOfKinSchema,
  bloodGroup: Joi.string().valid(...Object.values(BloodGroup)),
  genotype: Joi.string().trim(),
  allergies: Joi.array().items(Joi.string().trim()),
  insurance: insuranceSchema
});

// Same shape, nothing required — used for PATCH
export const updatePatientSchema = registerPatientSchema.fork(
  ['firstName', 'lastName', 'dateOfBirth', 'gender', 'phone', 'address'],
  (schema) => schema.optional()
).min(1);
