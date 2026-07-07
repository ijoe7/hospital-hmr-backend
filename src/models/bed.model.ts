import { Schema, model, Document, Types } from 'mongoose';
import { BedStatus } from '../types/enums';

export interface IBed extends Document {
  ward: Types.ObjectId;
  bedNumber: string;
  status: BedStatus;
  dailyRate: number;
  createdAt: Date;
  updatedAt: Date;
}

const BedSchema = new Schema<IBed>(
  {
    ward: { type: Schema.Types.ObjectId, ref: 'Ward', required: true },
    bedNumber: { type: String, required: true },
    status: { type: String, enum: Object.values(BedStatus), default: BedStatus.AVAILABLE },
    dailyRate: { type: Number, required: true, min: 0 }
  },
  {
    timestamps: true
  }
);

BedSchema.index({ ward: 1, bedNumber: 1 }, { unique: true });

export const Bed = model<IBed>('Bed', BedSchema);
