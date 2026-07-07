import 'express-serve-static-core';
import { JwtPayload } from 'jsonwebtoken';
import { StaffRole } from '../enums';

declare module 'express-serve-static-core' {
  interface Request {
    auth?: JwtPayload & {
      staffId: string;
      email: string;
      role: StaffRole;
    };
    files?: {
      [fieldname: string]: Express.Multer.File[];
    } | Express.Multer.File[];
  }
}
