import { Schema, model, Document, Types } from 'mongoose';
import { EncounterType, EncounterStatus, PaymentStatus } from '../types/enums';

export interface IEncounter extends Document {
  patient: Types.ObjectId;
  type: EncounterType;
  status: EncounterStatus;
  // Pay-at-reception gate: consultation must be paid before the patient sees the doctor
  consultationPaymentStatus: PaymentStatus;
  invoice?: Types.ObjectId;
  attendingDoctor?: Types.ObjectId;
  department?: string;
  startedAt: Date;
  closedAt?: Date;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EncounterSchema = new Schema<IEncounter>(
  {
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    type: { type: String, enum: Object.values(EncounterType), default: EncounterType.OUTPATIENT },
    status: { type: String, enum: Object.values(EncounterStatus), default: EncounterStatus.REGISTERED },
    consultationPaymentStatus: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
    invoice: { type: Schema.Types.ObjectId, ref: 'Invoice' },
    attendingDoctor: { type: Schema.Types.ObjectId, ref: 'Staff' },
    department: { type: String },
    startedAt: { type: Date, default: Date.now },
    closedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true }
  },
  {
    timestamps: true
  }
);

EncounterSchema.index({ patient: 1, createdAt: -1 });
EncounterSchema.index({ status: 1 });

export const Encounter = model<IEncounter>('Encounter', EncounterSchema);
