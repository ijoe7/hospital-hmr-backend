import { Response } from 'express';
import Joi from 'joi';
import { Result } from './result.helpers';
import { createSuccessResponse, createErrorResponse } from './response.utils';
import { httpStatus } from './httpStatus.utils';

/**
 * Error with an HTTP status code, thrown/returned by services so
 * controllers don't have to guess which status a failure maps to.
 */
export class AppError extends Error {
  constructor(message: string, public statusCode: number = httpStatus.badRequest) {
    super(message);
  }
}

export const statusOf = (err: Error): number =>
  err instanceof AppError ? err.statusCode : httpStatus.serverError;

/** Standard controller ending: map a service Result to an HTTP response. */
export function sendResult<T>(res: Response, result: Result<T>, successStatus: number = httpStatus.ok, message?: string) {
  if (result.err) {
    res.status(statusOf(result.err)).json(createErrorResponse(result.err.message));
    return;
  }
  res.status(successStatus).json(createSuccessResponse(result.value, message));
}

/** Reusable Joi fragment for Mongo ObjectId path/body params. */
export const objectId = Joi.string().hex().length(24);
