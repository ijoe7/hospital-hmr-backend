import { Router } from 'express';
import authRoutes from './auth.routes';
import patientRoutes from './patient.routes';
import encounterRoutes from './encounter.routes';
import triageRoutes from './triage.routes';
import consultationRoutes from './consultation.routes';
import labRoutes from './lab.routes';
import radiologyRoutes from './radiology.routes';
import pharmacyRoutes from './pharmacy.routes';
import admissionRoutes from './admission.routes';
import nursingRoutes from './nursing.routes';
import dischargeRoutes from './discharge.routes';
import billingRoutes from './billing.routes';
import reportRoutes from './report.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/patients', patientRoutes);
router.use('/encounters', encounterRoutes);
router.use('/triage', triageRoutes);
router.use('/consultations', consultationRoutes);
router.use('/lab', labRoutes);
router.use('/radiology', radiologyRoutes);
router.use('/pharmacy', pharmacyRoutes);
router.use('/admissions', admissionRoutes);
router.use('/nursing', nursingRoutes);
router.use('/discharge', dischargeRoutes);
router.use('/billing', billingRoutes);
router.use('/reports', reportRoutes);

export default router;
