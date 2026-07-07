import Joi from 'joi';
import { StaffRole } from '../types/enums';

export interface RegisterStaffDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: StaffRole;
  department?: string;
  licenseNumber?: string;
}

export const registerStaffSchema = Joi.object<RegisterStaffDto>({
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.pattern.base': 'password must contain at least one lowercase letter, one uppercase letter and one number'
    }),
  firstName: Joi.string().trim().required(),
  lastName: Joi.string().trim().required(),
  phone: Joi.string().trim().required(),
  role: Joi.string().valid(...Object.values(StaffRole)).required(),
  department: Joi.string().trim(),
  licenseNumber: Joi.string().trim()
});

export interface LoginDto {
  email: string;
  password: string;
}

export const loginSchema = Joi.object<LoginDto>({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});
