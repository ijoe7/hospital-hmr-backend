import { Schema, model, Document, Types } from 'mongoose';
import { MedicationRoute, MedicationAdministrationStatus } from '../types/enums';

export interface IMedicationAdministration extends Document {
  admission: Types.ObjectId;
  patient: Types.ObjectId;
  prescription?: Types.ObjectId;
  drugName: string;
  dosage: string;
  route: MedicationRoute;
  administeredBy: Types.ObjectId;
  administeredAt: Date;
  status: MedicationAdministrationStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MedicationAdministrationSchema = new Schema<IMedicationAdministration>(
  {
    admission: { type: Schema.Types.ObjectId, ref: 'Admission', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    prescription: { type: Schema.Types.ObjectId, ref: 'Prescription' },
    drugName: { type: String, required: true },
    dosage: { type: String, required: true },
    route: { type: String, enum: Object.values(MedicationRoute), default: MedicationRoute.ORAL },
    administeredBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    administeredAt: { type: Date, default: Date.now },
    status: { type: String, enum: Object.values(MedicationAdministrationStatus), default: MedicationAdministrationStatus.GIVEN },
    notes: { type: String }
  },
  {
    timestamps: true
  }
);

MedicationAdministrationSchema.index({ admission: 1, administeredAt: -1 });

export const MedicationAdministration = model<IMedicationAdministration>(
  'MedicationAdministration',
  MedicationAdministrationSchema
);
