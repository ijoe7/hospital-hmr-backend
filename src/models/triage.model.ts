import { Schema, model, Document, Types } from 'mongoose';
import { TriagePriority } from '../types/enums';

export interface IVitals {
  temperature?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  pulseRate?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  bmi?: number;
}

// Shared with nursing notes (inpatient vitals monitoring)
export const VitalsSchema = new Schema<IVitals>(
  {
    temperature: { type: Number },
    bloodPressureSystolic: { type: Number },
    bloodPressureDiastolic: { type: Number },
    pulseRate: { type: Number },
    respiratoryRate: { type: Number },
    oxygenSaturation: { type: Number },
    weight: { type: Number },
    height: { type: Number },
    bmi: { type: Number }
  },
  { _id: false }
);

export interface ITriage extends Document {
  encounter: Types.ObjectId;
  patient: Types.ObjectId;
  vitals: IVitals;
  complaints: string;
  priority: TriagePriority;
  nurse: Types.ObjectId;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TriageSchema = new Schema<ITriage>(
  {
    encounter: { type: Schema.Types.ObjectId, ref: 'Encounter', required: true, unique: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    vitals: { type: VitalsSchema, required: true },
    complaints: { type: String, required: true },
    priority: { type: String, enum: Object.values(TriagePriority), default: TriagePriority.ROUTINE },
    nurse: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    notes: { type: String }
  },
  {
    timestamps: true
  }
);

export const Triage = model<ITriage>('Triage', TriageSchema);
