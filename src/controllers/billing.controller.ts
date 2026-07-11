import { httpStatus } from '../helpers/httpStatus.utils';
import { Request, Response } from 'express';
import { ValidationHelper } from '../helpers/validation.helper';
import { createErrorResponse } from '../helpers/response.utils';
import { sendResult } from '../helpers/http.helpers';
import { createInvoiceSchema, recordPaymentSchema, waiveInvoiceSchema, CreateInvoiceDto, RecordPaymentDto, WaiveInvoiceDto } from '../dtos/billing.dto';
import { billingService } from '../services/billing.service';
import { notImplemented } from '../helpers/stub.helpers';

export const createInvoice = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<CreateInvoiceDto>(req.body, createInvoiceSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await billingService.createInvoice(validation.value, req.auth!.staffId);
  sendResult(res, result, httpStatus.created, 'Invoice created successfully');
};

export const listInvoices = async (req: Request, res: Response) => {
  const result = await billingService.listInvoices(req.query);
  sendResult(res, result);
};

export const getInvoice = async (req: Request, res: Response) => {
  const result = await billingService.getInvoice(req.params.id as string);
  sendResult(res, result);
};

export const recordPayment = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<RecordPaymentDto>(req.body, recordPaymentSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await billingService.recordPayment(req.params.id as string, validation.value, req.auth!.staffId);
  sendResult(res, result, httpStatus.created, 'Payment recorded successfully');
};

export const waiveInvoice = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<WaiveInvoiceDto>(req.body, waiveInvoiceSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await billingService.waiveInvoice(
    req.params.id as string,
    validation.value.reason,
    req.auth!.staffId,
    req.ip
  );
  sendResult(res, result, httpStatus.ok, 'Invoice waived — services unlocked');
};

export const listPayments = async (req: Request, res: Response) => {
  const result = await billingService.listPayments(req.query);
  sendResult(res, result);
};

// Insurance claims come with the billing deep-dive (phase 3)
export const submitClaim = notImplemented('Submit insurance claim');
