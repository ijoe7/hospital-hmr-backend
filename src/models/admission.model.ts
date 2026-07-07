import { Schema, model, Document, Types } from 'mongoose';
import { AdmissionStatus } from '../types/enums';

export interface INursingAssessment {
  assessedBy: Types.ObjectId;
  notes: string;
  assessedAt: Date;
}

export interface IAdmission extends Document {
  encounter: Types.ObjectId;
  patient: Types.ObjectId;
  admittedBy: Types.ObjectId;
  ward: Types.ObjectId;
  bed: Types.ObjectId;
  admissionDiagnosis: string;
  status: AdmissionStatus;
  nursingAssessment?: INursingAssessment;
  admittedAt: Date;
  dischargedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const NursingAssessmentSchema = new Schema<INursingAssessment>(
  {
    assessedBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    notes: { type: String, required: true },
    assessedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const AdmissionSchema = new Schema<IAdmission>(
  {
    encounter: { type: Schema.Types.ObjectId, ref: 'Encounter', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    admittedBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    ward: { type: Schema.Types.ObjectId, ref: 'Ward', required: true },
    bed: { type: Schema.Types.ObjectId, ref: 'Bed', required: true },
    admissionDiagnosis: { type: String, required: true },
    status: { type: String, enum: Object.values(AdmissionStatus), default: AdmissionStatus.ADMITTED },
    nursingAssessment: { type: NursingAssessmentSchema },
    admittedAt: { type: Date, default: Date.now },
    dischargedAt: { type: Date }
  },
  {
    timestamps: true
  }
);

AdmissionSchema.index({ encounter: 1 });
AdmissionSchema.index({ patient: 1, createdAt: -1 });
AdmissionSchema.index({ status: 1 });

export const Admission = model<IAdmission>('Admission', AdmissionSchema);
