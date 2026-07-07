import { Invoice, IInvoice } from '../models/invoice.model';
import { Payment, IPayment } from '../models/payment.model';
import { BaseRepository } from './base.repository';

export class InvoiceRepository extends BaseRepository<IInvoice> { }
export class PaymentRepository extends BaseRepository<IPayment> { }

export const invoiceRepository = new InvoiceRepository(Invoice);
export const paymentRepository = new PaymentRepository(Payment);
