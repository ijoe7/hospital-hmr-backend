import jwt from 'jsonwebtoken';
import config from '../config/config';
import { StaffRole } from '../types/enums';

export interface TokenSignature {
  staffId: string;
  email: string;
  role: StaffRole;
}

export const createAccessToken = (signature: TokenSignature) => {
  const expiresIn = 8 * 60 * 60; // 8 hours (one shift) in seconds
  const expiresAt = new Date(Date.now() + expiresIn * 1000);
  const token = jwt.sign(signature, config.accessTokenSecret, { expiresIn });

  return {
    token,
    expiresIn,
    expiresAt
  };
};
