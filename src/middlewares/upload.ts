import { httpStatus } from '../helpers/httpStatus.utils';
import multer, { MulterError } from 'multer';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import { createErrorResponse } from '../helpers/response.utils';

const storage = multer.memoryStorage(); // Store file in memory as buffer

export const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    const allowedExtensions = ['.jpeg', '.jpg', '.png', '.pdf'];
    const extension = path.extname(file.originalname).toLowerCase();

    if (allowedMimeTypes.includes(file.mimetype) && allowedExtensions.includes(extension)) {
      cb(null, true);
    } else {
      cb(new Error('Only images and PDF files are allowed.'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit (radiology reports/scans)
  }
});

export const handleUploadError = (err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (!err) {
    next();
    return;
  }

  if (err instanceof MulterError && (err as any).code === 'LIMIT_FILE_SIZE') {
    res.status(httpStatus.payloadTooLarge).json(createErrorResponse('File size must not exceed 10MB'));
    return;
  }

  if (err instanceof Error && err.message === 'Only images and PDF files are allowed.') {
    res.status(httpStatus.badRequest).json(createErrorResponse(err.message));
    return;
  }

  next(err);
};
