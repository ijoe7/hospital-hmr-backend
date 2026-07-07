import { Schema, model, Document } from 'mongoose';
import { DrugForm } from '../types/enums';

export interface IDrug extends Document {
  name: string;
  genericName?: string;
  form: DrugForm;
  strength?: string;
  stockQuantity: number;
  reorderLevel: number;
  unitPrice: number;
  batchNumber?: string;
  expiryDate?: Date;
  supplier?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DrugSchema = new Schema<IDrug>(
  {
    name: { type: String, required: true },
    genericName: { type: String },
    form: { type: String, enum: Object.values(DrugForm), required: true },
    strength: { type: String },
    stockQuantity: { type: Number, default: 0, min: 0 },
    reorderLevel: { type: Number, default: 10 },
    unitPrice: { type: Number, required: true, min: 0 },
    batchNumber: { type: String },
    expiryDate: { type: Date },
    supplier: { type: String },
    isActive: { type: Boolean, default: true }
  },
  {
    timestamps: true
  }
);

DrugSchema.index({ name: 1, strength: 1 });

export const Drug = model<IDrug>('Drug', DrugSchema);
