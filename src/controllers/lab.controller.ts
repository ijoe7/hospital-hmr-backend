import { httpStatus } from '../helpers/httpStatus.utils';
import { Request, Response } from 'express';
import { ValidationHelper } from '../helpers/validation.helper';
import { createErrorResponse } from '../helpers/response.utils';
import { sendResult } from '../helpers/http.helpers';
import { createLabOrderSchema, enterLabResultSchema, CreateLabOrderDto, EnterLabResultDto } from '../dtos/lab.dto';
import { labService } from '../services/lab.service';

export const createLabOrder = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<CreateLabOrderDto>(req.body, createLabOrderSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await labService.createOrder(validation.value, req.auth!.staffId);
  sendResult(res, result, httpStatus.created, 'Lab order created — invoice awaiting payment at reception');
};

export const listLabOrders = async (req: Request, res: Response) => {
  const result = await labService.listOrders(req.query);
  sendResult(res, result);
};

export const getLabOrder = async (req: Request, res: Response) => {
  const result = await labService.getOrder(req.params.id as string);
  sendResult(res, result);
};

export const collectSample = async (req: Request, res: Response) => {
  const result = await labService.collectSample(req.params.id as string, req.auth!.staffId);
  sendResult(res, result, httpStatus.ok, 'Sample collected');
};

export const enterLabResult = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<EnterLabResultDto>(req.body, enterLabResultSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await labService.enterResult(req.params.id as string, validation.value, req.auth!.staffId);
  sendResult(res, result, httpStatus.created, 'Results entered — awaiting validation');
};

export const validateLabResult = async (req: Request, res: Response) => {
  const result = await labService.validateResult(req.params.id as string, req.auth!.staffId);
  sendResult(res, result, httpStatus.ok, 'Result validated — doctor notified');
};

export const reviewLabResult = async (req: Request, res: Response) => {
  const result = await labService.reviewResult(req.params.id as string, req.auth!.staffId);
  sendResult(res, result, httpStatus.ok, 'Result reviewed');
};

export const listPendingReview = async (req: Request, res: Response) => {
  const result = await labService.pendingReview();
  sendResult(res, result);
};
