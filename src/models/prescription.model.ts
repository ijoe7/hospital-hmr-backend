import { Schema, model, Document, Types } from 'mongoose';
import { MedicationRoute, PrescriptionStatus, PaymentStatus } from '../types/enums';

export interface IPrescriptionItem {
  drug?: Types.ObjectId;
  drugName: string;
  dosage: string;
  route: MedicationRoute;
  frequency: string;
  duration: string;
  quantity: number;
  instructions?: string;
}

export interface IPrescription extends Document {
  encounter: Types.ObjectId;
  patient: Types.ObjectId;
  prescribedBy: Types.ObjectId;
  items: IPrescriptionItem[];
  status: PrescriptionStatus;
  reviewedBy?: Types.ObjectId;
  // Patient pays at reception, shows the receipt at the pharmacy
  paymentStatus: PaymentStatus;
  invoice?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PrescriptionItemSchema = new Schema<IPrescriptionItem>(
  {
    drug: { type: Schema.Types.ObjectId, ref: 'Drug' },
    drugName: { type: String, required: true },
    dosage: { type: String, required: true },
    route: { type: String, enum: Object.values(MedicationRoute), default: MedicationRoute.ORAL },
    frequency: { type: String, required: true },
    duration: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    instructions: { type: String }
  },
  { _id: false }
);

const PrescriptionSchema = new Schema<IPrescription>(
  {
    encounter: { type: Schema.Types.ObjectId, ref: 'Encounter', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    prescribedBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    items: { type: [PrescriptionItemSchema], required: true },
    status: { type: String, enum: Object.values(PrescriptionStatus), default: PrescriptionStatus.PENDING_REVIEW },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'Staff' },
    paymentStatus: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
    invoice: { type: Schema.Types.ObjectId, ref: 'Invoice' }
  },
  {
    timestamps: true
  }
);

PrescriptionSchema.index({ encounter: 1 });
PrescriptionSchema.index({ status: 1 });

export const Prescription = model<IPrescription>('Prescription', PrescriptionSchema);
