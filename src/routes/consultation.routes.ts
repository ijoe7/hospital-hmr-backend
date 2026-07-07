import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as consultationController from '../controllers/consultation.controller';

const router = Router();

router.use(authenticate);

router.post('/', authorize(StaffRole.DOCTOR), consultationController.createConsultation);
router.get('/queue', authorize(StaffRole.DOCTOR), consultationController.listConsultationQueue);
router.get('/encounter/:encounterId', authorize(StaffRole.DOCTOR, StaffRole.NURSE), consultationController.listConsultationsForEncounter);
router.get('/:id', authorize(StaffRole.DOCTOR, StaffRole.NURSE), consultationController.getConsultation);
router.patch('/:id', authorize(StaffRole.DOCTOR), consultationController.updateConsultation);

export default router;
