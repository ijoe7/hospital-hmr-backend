import { httpStatus } from '../helpers/httpStatus.utils';
import { Result } from '../helpers/result.helpers';
import { AppError } from '../helpers/http.helpers';
import { generateInvoiceNumber } from '../helpers/hospitalNumber.helper';
import { parsePagination, PaginatedResult } from '../helpers/pagination.helper';
import { invoiceRepository, paymentRepository } from '../repositories/billing.repository';
import { Invoice, IInvoice } from '../models/invoice.model';
import { IPayment } from '../models/payment.model';
import { Encounter } from '../models/encounter.model';
import { LabOrder } from '../models/labOrder.model';
import { Prescription } from '../models/prescription.model';
import { CreateInvoiceDto, RecordPaymentDto } from '../dtos/billing.dto';
import {
  InvoiceStatus,
  InvoiceItemCategory,
  PaymentStatus,
  LabOrderStatus
} from '../types/enums';

class BillingService {
  /**
   * Creates an invoice from line items. Amounts are always computed
   * server-side (quantity * unitPrice) — never trusted from the client.
   */
  async createInvoice(data: CreateInvoiceDto, staffId: string): Promise<Result<IInvoice>> {
    const invoiceNumber = await generateInvoiceNumber();
    if (invoiceNumber.err || !invoiceNumber.value) {
      return Result.error(invoiceNumber.err || new Error('Failed to generate invoice number'));
    }

    const items = data.items.map((item) => {
      const quantity = item.quantity || 1;
      return { ...item, quantity, amount: quantity * item.unitPrice };
    });
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const discount = data.discount || 0;
    const totalAmount = Math.max(0, subtotal - discount);

    return invoiceRepository.create({
      invoiceNumber: invoiceNumber.value,
      patient: data.patient,
      encounter: data.encounter,
      payerType: data.payerType,
      items,
      subtotal,
      discount,
      totalAmount,
      amountPaid: 0,
      balance: totalAmount,
      createdBy: staffId
    });
  }

  /**
   * Cashier records a payment against an invoice. When the invoice is
   * fully settled, the "paid" state is propagated to whatever the
   * invoice bills (consultation / lab order / prescription) so those
   * departments can proceed — this is the pay-at-reception gate.
   */
  async recordPayment(invoiceId: string, data: RecordPaymentDto, staffId: string): Promise<Result<{ payment: IPayment; invoice: IInvoice }>> {
    const found = await invoiceRepository.findById(invoiceId);
    if (found.err) return Result.error(found.err);
    const invoice = found.value;
    if (!invoice) return Result.error(new AppError('Invoice not found', httpStatus.notFound));

    if (invoice.status === InvoiceStatus.PAID) return Result.error(new AppError('Invoice is already fully paid'));
    if (invoice.status === InvoiceStatus.CANCELLED || invoice.status === InvoiceStatus.WAIVED) {
      return Result.error(new AppError(`Cannot pay a ${invoice.status} invoice`));
    }
    if (data.amount > invoice.balance) {
      return Result.error(new AppError(`Amount exceeds outstanding balance of ${invoice.balance}`));
    }

    const paymentResult = await paymentRepository.create({
      invoice: invoice._id,
      patient: invoice.patient,
      amount: data.amount,
      method: data.method,
      reference: data.reference,
      receivedBy: staffId
    });
    if (paymentResult.err || !paymentResult.value) {
      return Result.error(paymentResult.err || new Error('Failed to record payment'));
    }

    const amountPaid = invoice.amountPaid + data.amount;
    const balance = invoice.totalAmount - amountPaid;
    const status = balance <= 0 ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID;

    const updated = await invoiceRepository.updateById(String(invoice._id), { amountPaid, balance, status });
    if (updated.err || !updated.value) {
      return Result.error(updated.err || new Error('Failed to update invoice'));
    }

    if (status === InvoiceStatus.PAID) {
      await this.propagateInvoicePaid(updated.value);
    }

    return Result.value({ payment: paymentResult.value, invoice: updated.value });
  }

  /** Unlock the services this invoice was billing. */
  private async propagateInvoicePaid(invoice: IInvoice): Promise<void> {
    const categories = new Set(invoice.items.map((item) => item.category));

    if (categories.has(InvoiceItemCategory.CONSULTATION)) {
      await Encounter.updateMany(
        { invoice: invoice._id },
        { consultationPaymentStatus: PaymentStatus.PAID }
      ).exec();
    }
    if (categories.has(InvoiceItemCategory.LABORATORY)) {
      await LabOrder.updateMany(
        { invoice: invoice._id },
        { paymentStatus: PaymentStatus.PAID, status: LabOrderStatus.PAID }
      ).exec();
    }
    if (categories.has(InvoiceItemCategory.PHARMACY)) {
      await Prescription.updateMany(
        { invoice: invoice._id },
        { paymentStatus: PaymentStatus.PAID }
      ).exec();
    }
  }

  async listInvoices(query: Record<string, any>): Promise<Result<PaginatedResult<IInvoice>>> {
    const filter: Record<string, any> = {};
    if (query.patient) filter.patient = query.patient;
    if (query.encounter) filter.encounter = query.encounter;
    if (query.status) filter.status = query.status;
    return invoiceRepository.paginate(filter, parsePagination(query));
  }

  async getInvoice(id: string): Promise<Result<{ invoice: IInvoice; payments: IPayment[] }>> {
    const found = await invoiceRepository.findById(id);
    if (found.err) return Result.error(found.err);
    if (!found.value) return Result.error(new AppError('Invoice not found', httpStatus.notFound));

    const payments = await paymentRepository.findAll({ invoice: found.value._id });
    if (payments.err) return Result.error(payments.err);

    return Result.value({ invoice: found.value, payments: payments.value || [] });
  }

  async listPayments(query: Record<string, any>): Promise<Result<PaginatedResult<IPayment>>> {
    const filter: Record<string, any> = {};
    if (query.invoice) filter.invoice = query.invoice;
    if (query.patient) filter.patient = query.patient;
    return paymentRepository.paginate(filter, parsePagination(query));
  }
}

export const billingService = new BillingService();
