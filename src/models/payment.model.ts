import { Schema, model, Document, Types } from 'mongoose';
import { PaymentMethod } from '../types/enums';

export interface IPayment extends Document {
  invoice: Types.ObjectId;
  patient: Types.ObjectId;
  amount: number;
  method: PaymentMethod;
  reference?: string;
  receivedBy: Types.ObjectId;
  paidAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    invoice: { type: Schema.Types.ObjectId, ref: 'Invoice', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, enum: Object.values(PaymentMethod), required: true },
    reference: { type: String },
    receivedBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    paidAt: { type: Date, default: Date.now }
  },
  {
    timestamps: true
  }
);

PaymentSchema.index({ invoice: 1 });

export const Payment = model<IPayment>('Payment', PaymentSchema);
