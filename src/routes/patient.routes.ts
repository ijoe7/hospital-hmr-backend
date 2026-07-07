import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as patientController from '../controllers/patient.controller';

const router = Router();

router.use(authenticate);

router.post('/', authorize(StaffRole.FRONT_DESK), patientController.registerPatient);
router.get('/search', authorize(StaffRole.FRONT_DESK, StaffRole.NURSE, StaffRole.DOCTOR, StaffRole.CASHIER), patientController.searchPatients);
router.get('/', authorize(StaffRole.FRONT_DESK, StaffRole.MANAGEMENT), patientController.listPatients);
router.get('/:id', authorize(StaffRole.FRONT_DESK, StaffRole.NURSE, StaffRole.DOCTOR, StaffRole.LAB_SCIENTIST, StaffRole.PHARMACIST, StaffRole.CASHIER), patientController.getPatient);
router.patch('/:id', authorize(StaffRole.FRONT_DESK), patientController.updatePatient);

export default router;
