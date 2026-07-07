import { Schema, model, Document, Types } from 'mongoose';
import { LabOrderStatus, OrderPriority, PaymentStatus } from '../types/enums';

export interface ILabTest {
  testName: string;
  testCode?: string;
  specimenType?: string;
  price: number;
}

export interface ILabOrder extends Document {
  encounter: Types.ObjectId;
  patient: Types.ObjectId;
  orderedBy: Types.ObjectId;
  tests: ILabTest[];
  status: LabOrderStatus;
  priority: OrderPriority;
  // Patient pays at reception before the lab collects a sample
  paymentStatus: PaymentStatus;
  invoice?: Types.ObjectId;
  sampleCollectedBy?: Types.ObjectId;
  sampleCollectedAt?: Date;
  clinicalNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LabTestSchema = new Schema<ILabTest>(
  {
    testName: { type: String, required: true },
    testCode: { type: String },
    specimenType: { type: String },
    price: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const LabOrderSchema = new Schema<ILabOrder>(
  {
    encounter: { type: Schema.Types.ObjectId, ref: 'Encounter', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    orderedBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    tests: { type: [LabTestSchema], required: true },
    status: { type: String, enum: Object.values(LabOrderStatus), default: LabOrderStatus.AWAITING_PAYMENT },
    priority: { type: String, enum: Object.values(OrderPriority), default: OrderPriority.ROUTINE },
    paymentStatus: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
    invoice: { type: Schema.Types.ObjectId, ref: 'Invoice' },
    sampleCollectedBy: { type: Schema.Types.ObjectId, ref: 'Staff' },
    sampleCollectedAt: { type: Date },
    clinicalNotes: { type: String }
  },
  {
    timestamps: true
  }
);

LabOrderSchema.index({ encounter: 1 });
LabOrderSchema.index({ status: 1 });
LabOrderSchema.index({ patient: 1, createdAt: -1 });

export const LabOrder = model<ILabOrder>('LabOrder', LabOrderSchema);
