import Joi from 'joi';
import { InvoiceItemCategory, PaymentMethod, PayerType } from '../types/enums';
import { objectId } from '../helpers/http.helpers';

export interface CreateInvoiceDto {
  patient: string;
  encounter?: string;
  payerType?: PayerType;
  items: { description: string; category: InvoiceItemCategory; sourceRef?: string; quantity?: number; unitPrice: number }[];
  discount?: number;
}

export const createInvoiceSchema = Joi.object<CreateInvoiceDto>({
  patient: objectId.required(),
  encounter: objectId,
  payerType: Joi.string().valid(...Object.values(PayerType)),
  items: Joi.array().items(
    Joi.object({
      description: Joi.string().trim().required(),
      category: Joi.string().valid(...Object.values(InvoiceItemCategory)).required(),
      sourceRef: objectId,
      quantity: Joi.number().integer().min(1).default(1),
      unitPrice: Joi.number().min(0).required()
    })
  ).min(1).required(),
  discount: Joi.number().min(0)
});

export interface WaiveInvoiceDto {
  reason: string;
}

export const waiveInvoiceSchema = Joi.object<WaiveInvoiceDto>({
  reason: Joi.string().trim().min(5).required()
});

export interface RecordPaymentDto {
  amount: number;
  method: PaymentMethod;
  reference?: string;
}

export const recordPaymentSchema = Joi.object<RecordPaymentDto>({
  amount: Joi.number().greater(0).required(),
  method: Joi.string().valid(...Object.values(PaymentMethod)).required(),
  reference: Joi.string().trim()
});
