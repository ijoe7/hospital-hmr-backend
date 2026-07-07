import { Request, Response, NextFunction } from 'express';
import { StaffRole } from '../types/enums';
import { createErrorResponse } from '../helpers/response.utils';

/**
 * Role-based access control. Admin is always allowed.
 * Usage: router.post('/', authenticate, authorize(StaffRole.FRONT_DESK), handler)
 */
export const authorize = (...roles: StaffRole[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth) {
      res.status(401).json(createErrorResponse('Not authenticated'));
      return;
    }
    if (req.auth.role !== StaffRole.ADMIN && !roles.includes(req.auth.role)) {
      res.status(403).json(createErrorResponse('Insufficient permissions'));
      return;
    }
    next();
  };
