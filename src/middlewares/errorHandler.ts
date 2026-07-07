import { Request, Response, NextFunction } from 'express';
import { createErrorResponse } from '../helpers/response.utils';
import { mongoErrorHandler } from '../helpers/db.helper';
import config from '../config/config';

export const notFound = (req: Request, res: Response) => {
  res.status(404).json(createErrorResponse(`Route ${req.method} ${req.originalUrl} not found`));
};

// Central error handler — must be registered LAST in app.ts.
// Express 5 forwards rejected async handlers here automatically.
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  console.error('Unhandled error:', err.name, err.message, config.environment === 'development' ? err.stack : '');

  const mapped = mongoErrorHandler.handleMongoError(err);
  const status = typeof err.statusCode === 'number' ? err.statusCode : 500;
  res.status(status).json(createErrorResponse(mapped.message || 'Internal server error'));
};
