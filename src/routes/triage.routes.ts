import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as triageController from '../controllers/triage.controller';

const router = Router();

router.use(authenticate);

router.post('/', authorize(StaffRole.NURSE), triageController.recordTriage);
router.get('/queue', authorize(StaffRole.NURSE, StaffRole.DOCTOR), triageController.listTriageQueue);
router.get('/encounter/:encounterId', authorize(StaffRole.NURSE, StaffRole.DOCTOR), triageController.getTriageForEncounter);

export default router;
