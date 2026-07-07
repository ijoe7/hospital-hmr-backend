import { Schema, model, Document, Types } from 'mongoose';
import { Gender, BloodGroup } from '../types/enums';

export interface INextOfKin {
  name: string;
  relationship: string;
  phone: string;
  address?: string;
}

export interface IInsurance {
  hasInsurance: boolean;
  provider?: string;
  hmoName?: string;
  policyNumber?: string;
  plan?: string;
  expiryDate?: Date;
}

export interface IPatient extends Document {
  hospitalNumber: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth: Date;
  gender: Gender;
  phone: string;
  email?: string;
  address: string;
  maritalStatus?: string;
  occupation?: string;
  nextOfKin?: INextOfKin;
  bloodGroup?: BloodGroup;
  genotype?: string;
  allergies: string[];
  insurance: IInsurance;
  registeredBy: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NextOfKinSchema = new Schema<INextOfKin>(
  {
    name: { type: String, required: true },
    relationship: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String }
  },
  { _id: false }
);

const InsuranceSchema = new Schema<IInsurance>(
  {
    hasInsurance: { type: Boolean, default: false },
    provider: { type: String },
    hmoName: { type: String },
    policyNumber: { type: String },
    plan: { type: String },
    expiryDate: { type: Date }
  },
  { _id: false }
);

const PatientSchema = new Schema<IPatient>(
  {
    hospitalNumber: { type: String, required: true, unique: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    middleName: { type: String },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: Object.values(Gender), required: true },
    phone: { type: String, required: true },
    email: { type: String, lowercase: true, trim: true },
    address: { type: String, required: true },
    maritalStatus: { type: String },
    occupation: { type: String },
    nextOfKin: { type: NextOfKinSchema },
    bloodGroup: { type: String, enum: Object.values(BloodGroup) },
    genotype: { type: String },
    allergies: { type: [String], default: [] },
    insurance: { type: InsuranceSchema, default: { hasInsurance: false } },
    registeredBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    isActive: { type: Boolean, default: true }
  },
  {
    timestamps: true
  }
);

PatientSchema.index({ lastName: 1, firstName: 1 });
PatientSchema.index({ phone: 1 });

export const Patient = model<IPatient>('Patient', PatientSchema);
