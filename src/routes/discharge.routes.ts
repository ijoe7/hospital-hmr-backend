import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as dischargeController from '../controllers/discharge.controller';

const router = Router();

router.use(authenticate);

router.post('/', authorize(StaffRole.DOCTOR), dischargeController.createDischargeSummary);
router.get('/encounter/:encounterId', authorize(StaffRole.DOCTOR, StaffRole.NURSE, StaffRole.CASHIER), dischargeController.getDischargeSummary);
router.post('/:id/clear-billing', authorize(StaffRole.CASHIER), dischargeController.clearBilling);

export default router;
