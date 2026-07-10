import { httpStatus } from '../helpers/httpStatus.utils';
import { Request, Response } from 'express';
import { ValidationHelper } from '../helpers/validation.helper';
import { createErrorResponse } from '../helpers/response.utils';
import { sendResult } from '../helpers/http.helpers';
import { createConsultationSchema, updateConsultationSchema, CreateConsultationDto, UpdateConsultationDto } from '../dtos/consultation.dto';
import { consultationService } from '../services/consultation.service';

export const createConsultation = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<CreateConsultationDto>(req.body, createConsultationSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await consultationService.create(validation.value, req.auth!.staffId);
  sendResult(res, result, httpStatus.created, 'Consultation started');
};

export const updateConsultation = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<UpdateConsultationDto>(req.body, updateConsultationSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await consultationService.update(req.params.id as string, validation.value);
  sendResult(res, result, httpStatus.ok, 'Consultation updated');
};

export const listConsultationQueue = async (req: Request, res: Response) => {
  const result = await consultationService.queue();
  sendResult(res, result);
};

export const getConsultation = async (req: Request, res: Response) => {
  const result = await consultationService.getById(req.params.id as string);
  sendResult(res, result);
};

export const listConsultationsForEncounter = async (req: Request, res: Response) => {
  const result = await consultationService.listForEncounter(req.params.encounterId as string);
  sendResult(res, result);
};
