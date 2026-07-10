import { httpStatus } from '../helpers/httpStatus.utils';
import { Request, Response } from 'express';
import { ValidationHelper } from '../helpers/validation.helper';
import { createErrorResponse } from '../helpers/response.utils';
import { sendResult } from '../helpers/http.helpers';
import {
  createPrescriptionSchema,
  reviewPrescriptionSchema,
  dispenseSchema,
  createDrugSchema,
  adjustStockSchema,
  CreatePrescriptionDto,
  ReviewPrescriptionDto,
  DispenseDto,
  CreateDrugDto,
  AdjustStockDto
} from '../dtos/pharmacy.dto';
import { pharmacyService } from '../services/pharmacy.service';

export const createPrescription = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<CreatePrescriptionDto>(req.body, createPrescriptionSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await pharmacyService.createPrescription(validation.value, req.auth!.staffId);
  sendResult(res, result, httpStatus.created, 'Prescription created — awaiting pharmacy review');
};

export const listPrescriptions = async (req: Request, res: Response) => {
  const result = await pharmacyService.listPrescriptions(req.query);
  sendResult(res, result);
};

export const getPrescription = async (req: Request, res: Response) => {
  const result = await pharmacyService.getPrescription(req.params.id as string);
  sendResult(res, result);
};

export const reviewPrescription = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<ReviewPrescriptionDto>(req.body, reviewPrescriptionSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await pharmacyService.reviewPrescription(req.params.id as string, validation.value, req.auth!.staffId);
  sendResult(res, result, httpStatus.ok, 'Prescription priced — invoice awaiting payment at reception');
};

export const dispensePrescription = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<DispenseDto>(req.body || {}, dispenseSchema);
  if (validation.err) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err.message));
    return;
  }
  const result = await pharmacyService.dispense(req.params.id as string, req.auth!.staffId, validation.value?.notes);
  sendResult(res, result, httpStatus.created, 'Medication dispensed');
};

export const createDrug = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<CreateDrugDto>(req.body, createDrugSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await pharmacyService.createDrug(validation.value);
  sendResult(res, result, httpStatus.created, 'Drug added to inventory');
};

export const listDrugs = async (req: Request, res: Response) => {
  const result = await pharmacyService.listDrugs(req.query);
  sendResult(res, result);
};

export const updateDrugStock = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<AdjustStockDto>(req.body, adjustStockSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await pharmacyService.adjustStock(req.params.id as string, validation.value.adjustment);
  sendResult(res, result, httpStatus.ok, 'Stock updated');
};
