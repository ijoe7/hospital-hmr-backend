import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as labController from '../controllers/lab.controller';

const router = Router();

router.use(authenticate);

router.post('/orders', authorize(StaffRole.DOCTOR), labController.createLabOrder);
router.get('/orders', authorize(StaffRole.LAB_SCIENTIST, StaffRole.DOCTOR, StaffRole.CASHIER), labController.listLabOrders);
router.get('/orders/:id', authorize(StaffRole.LAB_SCIENTIST, StaffRole.DOCTOR, StaffRole.CASHIER), labController.getLabOrder);
router.post('/orders/:id/collect-sample', authorize(StaffRole.LAB_SCIENTIST), labController.collectSample);
router.post('/orders/:id/results', authorize(StaffRole.LAB_SCIENTIST), labController.enterLabResult);
router.get('/results/pending-review', authorize(StaffRole.DOCTOR), labController.listPendingReview);
router.post('/results/:id/validate', authorize(StaffRole.LAB_SCIENTIST), labController.validateLabResult);
router.post('/results/:id/review', authorize(StaffRole.DOCTOR), labController.reviewLabResult);

export default router;
