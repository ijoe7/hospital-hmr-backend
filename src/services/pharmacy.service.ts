import { httpStatus } from '../helpers/httpStatus.utils';
import { Result } from '../helpers/result.helpers';
import { AppError } from '../helpers/http.helpers';
import { parsePagination, PaginatedResult } from '../helpers/pagination.helper';
import { prescriptionRepository, dispensingRepository, drugRepository } from '../repositories/pharmacy.repository';
import { encounterRepository } from '../repositories/encounter.repository';
import { billingService } from './billing.service';
import { IPrescription } from '../models/prescription.model';
import { IDispensing } from '../models/dispensing.model';
import { Drug, IDrug } from '../models/drug.model';
import { CreatePrescriptionDto, ReviewPrescriptionDto, CreateDrugDto } from '../dtos/pharmacy.dto';
import { CreateInvoiceDto } from '../dtos/billing.dto';
import { EncounterType, InvoiceItemCategory, PaymentStatus, PrescriptionStatus } from '../types/enums';

class PharmacyService {
  /** Doctor writes the e-prescription. No prices yet — pharmacy prices it at review. */
  async createPrescription(data: CreatePrescriptionDto, doctorId: string): Promise<Result<IPrescription>> {
    const encounter = await encounterRepository.findById(data.encounter);
    if (encounter.err) return Result.error(encounter.err);
    if (!encounter.value) return Result.error(new AppError('Encounter not found', httpStatus.notFound));

    return prescriptionRepository.create({
      encounter: data.encounter,
      patient: encounter.value.patient,
      prescribedBy: doctorId,
      items: data.items
    });
  }

  /**
   * Pharmacist reviews and prices the prescription — this produces the
   * invoice ("they inform you the amount to pay"). Prices come from the
   * drug inventory, or from itemPrices for items not in inventory.
   */
  async reviewPrescription(id: string, data: ReviewPrescriptionDto, pharmacistId: string): Promise<Result<IPrescription>> {
    const found = await prescriptionRepository.findById(id);
    if (found.err) return Result.error(found.err);
    const prescription = found.value;
    if (!prescription) return Result.error(new AppError('Prescription not found', httpStatus.notFound));
    if (prescription.status !== PrescriptionStatus.PENDING_REVIEW) {
      return Result.error(new AppError(`Prescription is already ${prescription.status}`));
    }

    // Resolve a unit price for every item
    const invoiceItems: CreateInvoiceDto['items'] = [];
    for (let i = 0; i < prescription.items.length; i++) {
      const item = prescription.items[i]!;
      let unitPrice = data.itemPrices?.[i] ?? null;

      if (unitPrice === null && item.drug) {
        const drug = await drugRepository.findById(String(item.drug));
        if (drug.err) return Result.error(drug.err);
        if (drug.value) unitPrice = drug.value.unitPrice;
      }
      if (unitPrice === null || unitPrice === undefined) {
        return Result.error(new AppError(`No price for "${item.drugName}" — provide itemPrices[${i}] or link the item to a drug in inventory`));
      }

      invoiceItems.push({
        description: `${item.drugName} (${item.dosage}) x${item.quantity}`,
        category: InvoiceItemCategory.PHARMACY,
        sourceRef: String(prescription._id),
        quantity: item.quantity,
        unitPrice
      });
    }

    const invoice = await billingService.createInvoice(
      {
        patient: String(prescription.patient),
        encounter: String(prescription.encounter),
        items: invoiceItems
      },
      pharmacistId
    );
    if (invoice.err || !invoice.value) {
      return Result.error(invoice.err || new Error('Failed to create pharmacy invoice'));
    }

    const updated = await prescriptionRepository.updateById(id, {
      status: PrescriptionStatus.AWAITING_PAYMENT,
      reviewedBy: pharmacistId,
      invoice: invoice.value._id
    });
    if (updated.err || !updated.value) {
      return Result.error(updated.err || new Error('Failed to update prescription'));
    }
    return Result.value(updated.value);
  }

  /**
   * Payment gate: the pharmacist confirms the invoice was settled at
   * reception (the "receipt"), hands over the medication, and stock is
   * decremented for inventory-linked items.
   */
  async dispense(id: string, pharmacistId: string, notes?: string): Promise<Result<IDispensing>> {
    const found = await prescriptionRepository.findById(id);
    if (found.err) return Result.error(found.err);
    const prescription = found.value;
    if (!prescription) return Result.error(new AppError('Prescription not found', httpStatus.notFound));

    if (prescription.status === PrescriptionStatus.DISPENSED) {
      return Result.error(new AppError('Prescription already dispensed', httpStatus.conflict));
    }
    if (!prescription.invoice) {
      return Result.error(new AppError('Prescription has not been reviewed/priced yet'));
    }
    if (prescription.paymentStatus === PaymentStatus.PENDING) {
      // Emergency visits are treated first and billed at exit
      const encounter = await encounterRepository.findById(String(prescription.encounter));
      if (encounter.err) return Result.error(encounter.err);
      if (encounter.value?.type !== EncounterType.EMERGENCY) {
        return Result.error(new AppError('Medications have not been paid for. Patient should pay at the reception and present the receipt.', httpStatus.paymentRequired));
      }
    }

    // Unit prices come from the invoice the pharmacist created at review
    const invoiceResult = await billingService.getInvoice(String(prescription.invoice));
    if (invoiceResult.err || !invoiceResult.value) {
      return Result.error(invoiceResult.err || new Error('Failed to load pharmacy invoice'));
    }
    const invoiceItems = invoiceResult.value.invoice.items;

    // Check and decrement stock for inventory-linked items
    for (const item of prescription.items) {
      if (!item.drug) continue;
      const stocked = await Drug.findOneAndUpdate(
        { _id: item.drug, stockQuantity: { $gte: item.quantity } },
        { $inc: { stockQuantity: -item.quantity } },
        { new: true }
      ).exec();
      if (!stocked) {
        return Result.error(new AppError(`Insufficient stock for ${item.drugName}`, httpStatus.conflict));
      }
    }

    const dispensing = await dispensingRepository.create({
      prescription: prescription._id,
      patient: prescription.patient,
      dispensedBy: pharmacistId,
      items: prescription.items.map((item, i) => ({
        drug: item.drug,
        drugName: item.drugName,
        quantityDispensed: item.quantity,
        unitPrice: invoiceItems[i]?.unitPrice ?? 0
      })),
      totalAmount: invoiceResult.value.invoice.totalAmount,
      notes
    });
    if (dispensing.err || !dispensing.value) {
      return Result.error(dispensing.err || new Error('Failed to record dispensing'));
    }

    await prescriptionRepository.updateById(id, { status: PrescriptionStatus.DISPENSED });

    return Result.value(dispensing.value);
  }

  async listPrescriptions(query: Record<string, any>): Promise<Result<PaginatedResult<IPrescription>>> {
    const filter: Record<string, any> = {};
    if (query.status) filter.status = query.status;
    if (query.patient) filter.patient = query.patient;
    if (query.encounter) filter.encounter = query.encounter;
    return prescriptionRepository.paginate(filter, parsePagination(query));
  }

  async getPrescription(id: string): Promise<Result<IPrescription>> {
    const found = await prescriptionRepository.findById(id);
    if (found.err) return Result.error(found.err);
    if (!found.value) return Result.error(new AppError('Prescription not found', httpStatus.notFound));
    return Result.value(found.value);
  }

  // --- Drug inventory ---

  async createDrug(data: CreateDrugDto): Promise<Result<IDrug>> {
    return drugRepository.create(data);
  }

  async listDrugs(query: Record<string, any>): Promise<Result<PaginatedResult<IDrug>>> {
    const filter: Record<string, any> = { isActive: true };
    if (query.q) filter.name = new RegExp(String(query.q).trim(), 'i');
    return drugRepository.paginate(filter, parsePagination(query));
  }

  async adjustStock(id: string, adjustment: number): Promise<Result<IDrug>> {
    try {
      const drug = await Drug.findOneAndUpdate(
        adjustment < 0 ? { _id: id, stockQuantity: { $gte: -adjustment } } : { _id: id },
        { $inc: { stockQuantity: adjustment } },
        { new: true }
      ).exec();
      if (!drug) return Result.error(new AppError('Drug not found or insufficient stock for adjustment', httpStatus.conflict));
      return Result.value(drug);
    } catch (error) {
      return Result.error(error as Error);
    }
  }
}

export const pharmacyService = new PharmacyService();
