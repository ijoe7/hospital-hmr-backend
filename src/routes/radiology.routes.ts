import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import { upload, handleUploadError } from '../middlewares/upload';
import * as radiologyController from '../controllers/radiology.controller';

const router = Router();

router.use(authenticate);

router.post('/orders', authorize(StaffRole.DOCTOR), radiologyController.createRadiologyOrder);
router.get('/orders', authorize(StaffRole.RADIOLOGIST, StaffRole.DOCTOR, StaffRole.CASHIER), radiologyController.listRadiologyOrders);
router.get('/orders/:id', authorize(StaffRole.RADIOLOGIST, StaffRole.DOCTOR, StaffRole.CASHIER), radiologyController.getRadiologyOrder);
router.post('/orders/:id/imaging-done', authorize(StaffRole.RADIOLOGIST), radiologyController.markImagingDone);
router.post(
  '/orders/:id/report',
  authorize(StaffRole.RADIOLOGIST),
  upload.array('files', 5),
  handleUploadError,
  radiologyController.uploadRadiologyReport
);
router.post('/orders/:id/review', authorize(StaffRole.DOCTOR), radiologyController.reviewRadiologyReport);

export default router;
