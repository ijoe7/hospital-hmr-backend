import { httpStatus } from '../helpers/httpStatus.utils';
import { Request, Response } from 'express';
import { ValidationHelper } from '../helpers/validation.helper';
import { createErrorResponse } from '../helpers/response.utils';
import { sendResult } from '../helpers/http.helpers';
import { recordTriageSchema, RecordTriageDto } from '../dtos/triage.dto';
import { triageService } from '../services/triage.service';

export const recordTriage = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<RecordTriageDto>(req.body, recordTriageSchema);
  if (validation.err || !validation.value) {
    res.status(httpStatus.badRequest).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await triageService.record(validation.value, req.auth!.staffId);
  sendResult(res, result, httpStatus.created, 'Triage recorded — patient queued for consultation');
};

export const listTriageQueue = async (req: Request, res: Response) => {
  const result = await triageService.queue();
  sendResult(res, result);
};

export const getTriageForEncounter = async (req: Request, res: Response) => {
  const result = await triageService.getForEncounter(req.params.encounterId as string);
  sendResult(res, result);
};
