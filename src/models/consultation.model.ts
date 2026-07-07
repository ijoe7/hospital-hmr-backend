import { Schema, model, Document, Types } from 'mongoose';
import { ConsultationOutcome } from '../types/enums';

export interface IDiagnosis {
  code?: string;
  description: string;
  type: 'provisional' | 'final';
}

export interface IConsultation extends Document {
  encounter: Types.ObjectId;
  patient: Types.ObjectId;
  doctor: Types.ObjectId;
  presentingComplaints: string;
  historyOfPresentingIllness?: string;
  pastMedicalHistory?: string;
  examinationFindings?: string;
  diagnoses: IDiagnosis[];
  plan?: string;
  outcome?: ConsultationOutcome;
  createdAt: Date;
  updatedAt: Date;
}

const DiagnosisSchema = new Schema<IDiagnosis>(
  {
    code: { type: String },
    description: { type: String, required: true },
    type: { type: String, enum: ['provisional', 'final'], default: 'provisional' }
  },
  { _id: false }
);

const ConsultationSchema = new Schema<IConsultation>(
  {
    encounter: { type: Schema.Types.ObjectId, ref: 'Encounter', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    presentingComplaints: { type: String, required: true },
    historyOfPresentingIllness: { type: String },
    pastMedicalHistory: { type: String },
    examinationFindings: { type: String },
    diagnoses: { type: [DiagnosisSchema], default: [] },
    plan: { type: String },
    outcome: { type: String, enum: Object.values(ConsultationOutcome) }
  },
  {
    timestamps: true
  }
);

ConsultationSchema.index({ encounter: 1 });
ConsultationSchema.index({ doctor: 1, createdAt: -1 });

export const Consultation = model<IConsultation>('Consultation', ConsultationSchema);
