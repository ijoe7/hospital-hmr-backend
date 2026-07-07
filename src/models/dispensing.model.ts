import { Schema, model, Document, Types } from 'mongoose';

export interface IDispensedItem {
  drug?: Types.ObjectId;
  drugName: string;
  quantityDispensed: number;
  batchNumber?: string;
  unitPrice: number;
}

export interface IDispensing extends Document {
  prescription: Types.ObjectId;
  patient: Types.ObjectId;
  dispensedBy: Types.ObjectId;
  items: IDispensedItem[];
  totalAmount: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DispensedItemSchema = new Schema<IDispensedItem>(
  {
    drug: { type: Schema.Types.ObjectId, ref: 'Drug' },
    drugName: { type: String, required: true },
    quantityDispensed: { type: Number, required: true, min: 1 },
    batchNumber: { type: String },
    unitPrice: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const DispensingSchema = new Schema<IDispensing>(
  {
    prescription: { type: Schema.Types.ObjectId, ref: 'Prescription', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    dispensedBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    items: { type: [DispensedItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    notes: { type: String }
  },
  {
    timestamps: true
  }
);

DispensingSchema.index({ prescription: 1 });

export const Dispensing = model<IDispensing>('Dispensing', DispensingSchema);
