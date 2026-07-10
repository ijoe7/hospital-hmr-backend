import Joi from 'joi';
import { MedicationRoute, DrugForm } from '../types/enums';
import { objectId } from '../helpers/http.helpers';

export interface CreatePrescriptionDto {
  encounter: string;
  items: {
    drug?: string;
    drugName: string;
    dosage: string;
    route?: MedicationRoute;
    frequency: string;
    duration: string;
    quantity: number;
    instructions?: string;
  }[];
}

export const createPrescriptionSchema = Joi.object<CreatePrescriptionDto>({
  encounter: objectId.required(),
  items: Joi.array().items(
    Joi.object({
      drug: objectId,
      drugName: Joi.string().trim().required(),
      dosage: Joi.string().trim().required(),
      route: Joi.string().valid(...Object.values(MedicationRoute)),
      frequency: Joi.string().trim().required(),
      duration: Joi.string().trim().required(),
      quantity: Joi.number().integer().min(1).required(),
      instructions: Joi.string().trim()
    })
  ).min(1).required()
});

export interface ReviewPrescriptionDto {
  // One price per prescription item (same order). Optional for items
  // that reference a drug in inventory — those default to the drug's unitPrice.
  itemPrices?: (number | null)[];
}

export const reviewPrescriptionSchema = Joi.object<ReviewPrescriptionDto>({
  itemPrices: Joi.array().items(Joi.number().min(0).allow(null))
});

export interface DispenseDto {
  notes?: string;
}

export const dispenseSchema = Joi.object<DispenseDto>({
  notes: Joi.string().trim()
});

export interface CreateDrugDto {
  name: string;
  genericName?: string;
  form: DrugForm;
  strength?: string;
  stockQuantity?: number;
  reorderLevel?: number;
  unitPrice: number;
  batchNumber?: string;
  expiryDate?: Date;
  supplier?: string;
}

export const createDrugSchema = Joi.object<CreateDrugDto>({
  name: Joi.string().trim().required(),
  genericName: Joi.string().trim(),
  form: Joi.string().valid(...Object.values(DrugForm)).required(),
  strength: Joi.string().trim(),
  stockQuantity: Joi.number().integer().min(0),
  reorderLevel: Joi.number().integer().min(0),
  unitPrice: Joi.number().min(0).required(),
  batchNumber: Joi.string().trim(),
  expiryDate: Joi.date(),
  supplier: Joi.string().trim()
});

export interface AdjustStockDto {
  adjustment: number; // positive = restock, negative = correction
}

export const adjustStockSchema = Joi.object<AdjustStockDto>({
  adjustment: Joi.number().integer().invalid(0).required()
});
