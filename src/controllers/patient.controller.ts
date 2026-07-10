import { httpStatus } from '../helpers/httpStatus.utils';
import { Request, Response } from 'express';
import { ValidationHelper } from '../helpers/validation.helper';
import { createErrorResponse } from '../helpers/response.utils';
import { sendResult } from '../helpers/http.helpers';
import { registerPatientSchema, updatePatientSchema, RegisterPatientDto } from '../dtos/patient.dto';
import { patientService } from '../services/patient.service';

export const registerPatient = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<RegisterPatientDto>(req.body, registerPatientSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await patientService.register(validation.value, req.auth!.staffId);
  sendResult(res, result, httpStatus.created, 'Patient registered successfully');
};

export const searchPatients = async (req: Request, res: Response) => {
  const result = await patientService.search(String(req.query.q || ''));
  sendResult(res, result);
};

export const getPatient = async (req: Request, res: Response) => {
  const result = await patientService.getById(req.params.id as string);
  sendResult(res, result);
};

export const listPatients = async (req: Request, res: Response) => {
  const result = await patientService.list(req.query);
  sendResult(res, result);
};

export const updatePatient = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject(req.body, updatePatientSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await patientService.update(req.params.id as string, validation.value);
  sendResult(res, result, httpStatus.ok, 'Patient updated successfully');
};
