import { Request, Response } from 'express';
import { ValidationHelper } from '../helpers/validation.helper';
import { createErrorResponse } from '../helpers/response.utils';
import { sendResult } from '../helpers/http.helpers';
import { openEncounterSchema, updateEncounterStatusSchema, OpenEncounterDto, UpdateEncounterStatusDto } from '../dtos/encounter.dto';
import { encounterService } from '../services/encounter.service';

export const openEncounter = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<OpenEncounterDto>(req.body, openEncounterSchema);
  if (validation.err || !validation.value) {
    res.status(400).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await encounterService.open(validation.value, req.auth!.staffId);
  sendResult(res, result, 201, 'Encounter opened — consultation invoice created');
};

export const getEncounter = async (req: Request, res: Response) => {
  const result = await encounterService.getById(req.params.id as string);
  sendResult(res, result);
};

export const listEncounters = async (req: Request, res: Response) => {
  const result = await encounterService.list(req.query);
  sendResult(res, result);
};

export const updateEncounterStatus = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<UpdateEncounterStatusDto>(req.body, updateEncounterStatusSchema);
  if (validation.err || !validation.value) {
    res.status(400).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const result = await encounterService.updateStatus(req.params.id as string, validation.value.status);
  sendResult(res, result, 200, 'Encounter status updated');
};

export const closeEncounter = async (req: Request, res: Response) => {
  const result = await encounterService.close(req.params.id as string);
  sendResult(res, result, 200, 'Encounter closed');
};
