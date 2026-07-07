import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as admissionController from '../controllers/admission.controller';

const router = Router();

router.use(authenticate);

router.post('/', authorize(StaffRole.DOCTOR), admissionController.admitPatient);
router.get('/', authorize(StaffRole.DOCTOR, StaffRole.NURSE, StaffRole.MANAGEMENT), admissionController.listAdmissions);
router.get('/:id', authorize(StaffRole.DOCTOR, StaffRole.NURSE, StaffRole.CASHIER), admissionController.getAdmission);
router.post('/:id/transfer', authorize(StaffRole.DOCTOR, StaffRole.NURSE), admissionController.transferPatient);
router.get('/wards/all', authorize(StaffRole.DOCTOR, StaffRole.NURSE, StaffRole.MANAGEMENT), admissionController.listWards);
router.post('/wards', authorize(StaffRole.MANAGEMENT), admissionController.createWard);
router.get('/beds/all', authorize(StaffRole.DOCTOR, StaffRole.NURSE, StaffRole.MANAGEMENT), admissionController.listBeds);
router.post('/beds', authorize(StaffRole.MANAGEMENT), admissionController.createBed);

export default router;
