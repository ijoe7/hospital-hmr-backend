import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { ValidationHelper } from '../helpers/validation.helper';
import { createSuccessResponse, createErrorResponse } from '../helpers/response.utils';
import { createAccessToken } from '../helpers/createAccessToken.utils';
import { registerStaffSchema, loginSchema, RegisterStaffDto, LoginDto } from '../dtos/auth.dto';
import { staffRepository } from '../repositories/staff.repository';
import { tokenRepository } from '../repositories/token.repository';
import { StaffRole } from '../types/enums';

/**
 * POST /api/auth/register
 * Open for initial bootstrap; will be admin-gated once the first admin exists.
 */
export const registerStaff = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<RegisterStaffDto>(req.body, registerStaffSchema);
  if (validation.err || !validation.value) {
    res.status(400).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const data = validation.value;

  const existing = await staffRepository.findByEmail(data.email);
  if (existing.err) {
    res.status(500).json(createErrorResponse(existing.err.message));
    return;
  }
  if (existing.value) {
    res.status(409).json(createErrorResponse('Staff with this email already exists'));
    return;
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);
  const created = await staffRepository.create({ ...data, password: hashedPassword });
  if (created.err || !created.value) {
    res.status(500).json(createErrorResponse(created.err?.message || 'Failed to create staff'));
    return;
  }

  const staff = created.value;
  res.status(201).json(
    createSuccessResponse(
      {
        id: staff._id,
        email: staff.email,
        firstName: staff.firstName,
        lastName: staff.lastName,
        role: staff.role
      },
      'Staff registered successfully'
    )
  );
};

/**
 * POST /api/auth/login
 */
export const login = async (req: Request, res: Response) => {
  const validation = ValidationHelper.validateObject<LoginDto>(req.body, loginSchema);
  if (validation.err || !validation.value) {
    res.status(400).json(createErrorResponse(validation.err?.message || 'Invalid data'));
    return;
  }
  const { email, password } = validation.value;

  const found = await staffRepository.findByEmail(email);
  if (found.err) {
    res.status(500).json(createErrorResponse(found.err.message));
    return;
  }
  const staff = found.value;
  if (!staff || !staff.isActive) {
    res.status(401).json(createErrorResponse('Invalid email or password'));
    return;
  }

  const passwordMatch = await bcrypt.compare(password, staff.password);
  if (!passwordMatch) {
    res.status(401).json(createErrorResponse('Invalid email or password'));
    return;
  }

  const { token, expiresIn, expiresAt } = createAccessToken({
    staffId: String(staff._id),
    email: staff.email,
    role: staff.role as StaffRole
  });

  const saved = await tokenRepository.upsertForStaff(String(staff._id), token, expiresAt);
  if (saved.err) {
    res.status(500).json(createErrorResponse(saved.err.message));
    return;
  }

  res.status(200).json(
    createSuccessResponse(
      {
        token,
        expiresIn,
        expiresAt,
        staff: {
          id: staff._id,
          email: staff.email,
          firstName: staff.firstName,
          lastName: staff.lastName,
          role: staff.role
        }
      },
      'Login successful'
    )
  );
};

/**
 * POST /api/auth/logout
 */
export const logout = async (req: Request, res: Response) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    res.status(400).json(createErrorResponse('Access token is missing'));
    return;
  }

  const deleted = await tokenRepository.deleteByToken(token);
  if (deleted.err) {
    res.status(500).json(createErrorResponse(deleted.err.message));
    return;
  }

  res.status(200).json(createSuccessResponse(null, 'Logged out successfully'));
};

/**
 * GET /api/auth/me
 */
export const me = async (req: Request, res: Response) => {
  if (!req.auth) {
    res.status(401).json(createErrorResponse('Not authenticated'));
    return;
  }
  const found = await staffRepository.findById(req.auth.staffId);
  if (found.err) {
    res.status(500).json(createErrorResponse(found.err.message));
    return;
  }
  if (!found.value) {
    res.status(404).json(createErrorResponse('Staff not found'));
    return;
  }
  const staff = found.value;
  res.status(200).json(
    createSuccessResponse({
      id: staff._id,
      email: staff.email,
      firstName: staff.firstName,
      lastName: staff.lastName,
      phone: staff.phone,
      role: staff.role,
      department: staff.department,
      isActive: staff.isActive
    })
  );
};
