import { Schema, model, Document } from 'mongoose';
import { StaffRole } from '../types/enums';

export interface IStaff extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: StaffRole;
  department?: string;
  licenseNumber?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StaffSchema = new Schema<IStaff>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true },
    role: { type: String, enum: Object.values(StaffRole), required: true },
    department: { type: String },
    licenseNumber: { type: String },
    isActive: { type: Boolean, default: true }
  },
  {
    timestamps: true
  }
);

export const Staff = model<IStaff>('Staff', StaffSchema);
