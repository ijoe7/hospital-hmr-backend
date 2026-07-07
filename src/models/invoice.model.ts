import { Schema, model, Document, Types } from 'mongoose';
import { InvoiceItemCategory, InvoiceStatus, PayerType, ClaimStatus } from '../types/enums';

export interface IInvoiceItem {
  description: string;
  category: InvoiceItemCategory;
  // Points back at the chargeable source document (LabOrder, Prescription, etc.)
  sourceRef?: Types.ObjectId;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface IClaim {
  hmoName: string;
  policyNumber: string;
  claimStatus: ClaimStatus;
}

export interface IInvoice extends Document {
  invoiceNumber: string;
  patient: Types.ObjectId;
  encounter?: Types.ObjectId;
  items: IInvoiceItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  amountPaid: number;
  balance: number;
  status: InvoiceStatus;
  payerType: PayerType;
  claim?: IClaim;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceItemSchema = new Schema<IInvoiceItem>(
  {
    description: { type: String, required: true },
    category: { type: String, enum: Object.values(InvoiceItemCategory), required: true },
    sourceRef: { type: Schema.Types.ObjectId },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const ClaimSchema = new Schema<IClaim>(
  {
    hmoName: { type: String, required: true },
    policyNumber: { type: String, required: true },
    claimStatus: { type: String, enum: Object.values(ClaimStatus), default: ClaimStatus.NOT_SUBMITTED }
  },
  { _id: false }
);

const InvoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    encounter: { type: Schema.Types.ObjectId, ref: 'Encounter' },
    items: { type: [InvoiceItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    balance: { type: Number, required: true },
    status: { type: String, enum: Object.values(InvoiceStatus), default: InvoiceStatus.PENDING },
    payerType: { type: String, enum: Object.values(PayerType), default: PayerType.SELF },
    claim: { type: ClaimSchema },
    createdBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true }
  },
  {
    timestamps: true
  }
);

InvoiceSchema.index({ patient: 1, status: 1 });

export const Invoice = model<IInvoice>('Invoice', InvoiceSchema);
