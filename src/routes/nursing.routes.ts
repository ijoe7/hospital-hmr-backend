import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as nursingController from '../controllers/nursing.controller';

const router = Router();

router.use(authenticate);

router.post('/notes', authorize(StaffRole.NURSE), nursingController.addNursingNote);
router.get('/notes/admission/:admissionId', authorize(StaffRole.NURSE, StaffRole.DOCTOR), nursingController.listNursingNotes);
router.post('/medications', authorize(StaffRole.NURSE), nursingController.recordMedicationAdministration);
router.get('/medications/admission/:admissionId', authorize(StaffRole.NURSE, StaffRole.DOCTOR), nursingController.listMedicationAdministrations);

export default router;
