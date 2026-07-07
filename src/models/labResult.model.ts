import { Schema, model, Document, Types } from 'mongoose';
import { ResultFlag } from '../types/enums';

export interface ILabResultEntry {
  testName: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  flag: ResultFlag;
}

export interface ILabResult extends Document {
  labOrder: Types.ObjectId;
  patient: Types.ObjectId;
  results: ILabResultEntry[];
  enteredBy: Types.ObjectId;
  validatedBy?: Types.ObjectId;
  validatedAt?: Date;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  comments?: string;
  // The "sealed result handed back to the doctor" flag
  doctorNotified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LabResultEntrySchema = new Schema<ILabResultEntry>(
  {
    testName: { type: String, required: true },
    value: { type: String, required: true },
    unit: { type: String },
    referenceRange: { type: String },
    flag: { type: String, enum: Object.values(ResultFlag), default: ResultFlag.NORMAL }
  },
  { _id: false }
);

const LabResultSchema = new Schema<ILabResult>(
  {
    labOrder: { type: Schema.Types.ObjectId, ref: 'LabOrder', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    results: { type: [LabResultEntrySchema], required: true },
    enteredBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    validatedBy: { type: Schema.Types.ObjectId, ref: 'Staff' },
    validatedAt: { type: Date },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'Staff' },
    reviewedAt: { type: Date },
    comments: { type: String },
    doctorNotified: { type: Boolean, default: false }
  },
  {
    timestamps: true
  }
);

LabResultSchema.index({ labOrder: 1 });

export const LabResult = model<ILabResult>('LabResult', LabResultSchema);
