import { Schema, model, Document, Types } from 'mongoose';

export interface IDischargeMedication {
  drugName: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface IDischargeSummary extends Document {
  encounter: Types.ObjectId;
  admission?: Types.ObjectId;
  patient: Types.ObjectId;
  doctor: Types.ObjectId;
  finalDiagnosis: string;
  treatmentSummary: string;
  dischargeMedications: IDischargeMedication[];
  followUpDate?: Date;
  followUpInstructions?: string;
  billingCleared: boolean;
  dischargedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DischargeMedicationSchema = new Schema<IDischargeMedication>(
  {
    drugName: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    duration: { type: String, required: true }
  },
  { _id: false }
);

const DischargeSummarySchema = new Schema<IDischargeSummary>(
  {
    encounter: { type: Schema.Types.ObjectId, ref: 'Encounter', required: true, unique: true },
    admission: { type: Schema.Types.ObjectId, ref: 'Admission' },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    finalDiagnosis: { type: String, required: true },
    treatmentSummary: { type: String, required: true },
    dischargeMedications: { type: [DischargeMedicationSchema], default: [] },
    followUpDate: { type: Date },
    followUpInstructions: { type: String },
    billingCleared: { type: Boolean, default: false },
    dischargedAt: { type: Date }
  },
  {
    timestamps: true
  }
);

export const DischargeSummary = model<IDischargeSummary>('DischargeSummary', DischargeSummarySchema);
