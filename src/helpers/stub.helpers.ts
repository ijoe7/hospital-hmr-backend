import { Request, Response } from 'express';
import { createErrorResponse } from './response.utils';

// Placeholder handler for endpoints scaffolded but not yet implemented
export const notImplemented = (feature: string) => (req: Request, res: Response) => {
  res.status(501).json(createErrorResponse(`${feature} is not implemented yet`));
};
