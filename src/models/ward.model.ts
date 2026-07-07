import { Schema, model, Document } from 'mongoose';
import { WardType } from '../types/enums';

export interface IWard extends Document {
  name: string;
  type: WardType;
  floor?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WardSchema = new Schema<IWard>(
  {
    name: { type: String, required: true, unique: true },
    type: { type: String, enum: Object.values(WardType), required: true },
    floor: { type: String },
    isActive: { type: Boolean, default: true }
  },
  {
    timestamps: true
  }
);

export const Ward = model<IWard>('Ward', WardSchema);
