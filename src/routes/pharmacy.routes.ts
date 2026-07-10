import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as pharmacyController from '../controllers/pharmacy.controller';

const router = Router();

router.use(authenticate);

router.post('/prescriptions', authorize(StaffRole.DOCTOR), pharmacyController.createPrescription);
router.get('/prescriptions', authorize(StaffRole.PHARMACIST, StaffRole.DOCTOR, StaffRole.CASHIER), pharmacyController.listPrescriptions);
router.get('/prescriptions/:id', authorize(StaffRole.PHARMACIST, StaffRole.DOCTOR, StaffRole.CASHIER), pharmacyController.getPrescription);
router.post('/prescriptions/:id/review', authorize(StaffRole.PHARMACIST), pharmacyController.reviewPrescription);
router.post('/prescriptions/:id/dispense', authorize(StaffRole.PHARMACIST), pharmacyController.dispensePrescription);
router.get('/drugs', authorize(StaffRole.PHARMACIST, StaffRole.DOCTOR, StaffRole.MANAGEMENT), pharmacyController.listDrugs);
router.post('/drugs', authorize(StaffRole.PHARMACIST), pharmacyController.createDrug);
router.patch('/drugs/:id/stock', authorize(StaffRole.PHARMACIST), pharmacyController.updateDrugStock);

export default router;
