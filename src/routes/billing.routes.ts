import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { StaffRole } from '../types/enums';
import * as billingController from '../controllers/billing.controller';

const router = Router();

router.use(authenticate);

router.post('/invoices', authorize(StaffRole.CASHIER, StaffRole.FRONT_DESK), billingController.createInvoice);
router.get('/invoices', authorize(StaffRole.CASHIER, StaffRole.FRONT_DESK, StaffRole.MANAGEMENT), billingController.listInvoices);
router.get('/invoices/:id', authorize(StaffRole.CASHIER, StaffRole.FRONT_DESK, StaffRole.PHARMACIST, StaffRole.LAB_SCIENTIST), billingController.getInvoice);
router.post('/invoices/:id/payments', authorize(StaffRole.CASHIER), billingController.recordPayment);
router.post('/invoices/:id/waive', authorize(StaffRole.MANAGEMENT), billingController.waiveInvoice);
router.get('/payments', authorize(StaffRole.CASHIER, StaffRole.MANAGEMENT), billingController.listPayments);
router.post('/invoices/:id/claims', authorize(StaffRole.CASHIER), billingController.submitClaim);

export default router;
