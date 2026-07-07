import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as reportController from '../controllers/report.controller';

const router = Router();

router.use(authenticate, authorize(StaffRole.MANAGEMENT));

router.get('/attendance', reportController.dailyAttendance);
router.get('/revenue', reportController.revenueReport);
router.get('/drug-consumption', reportController.drugConsumptionReport);
router.get('/bed-occupancy', reportController.bedOccupancyReport);

export default router;
