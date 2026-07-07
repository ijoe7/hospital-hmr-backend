import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as encounterController from '../controllers/encounter.controller';

const router = Router();

router.use(authenticate);

router.post('/', authorize(StaffRole.FRONT_DESK), encounterController.openEncounter);
router.get('/', authorize(StaffRole.FRONT_DESK, StaffRole.NURSE, StaffRole.DOCTOR, StaffRole.MANAGEMENT), encounterController.listEncounters);
router.get('/:id', authorize(StaffRole.FRONT_DESK, StaffRole.NURSE, StaffRole.DOCTOR, StaffRole.CASHIER), encounterController.getEncounter);
router.patch('/:id/status', authorize(StaffRole.FRONT_DESK, StaffRole.NURSE, StaffRole.DOCTOR), encounterController.updateEncounterStatus);
router.post('/:id/close', authorize(StaffRole.DOCTOR, StaffRole.FRONT_DESK), encounterController.closeEncounter);

export default router;
