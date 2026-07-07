import { Schema, model, Document, Types } from 'mongoose';
import { NursingNoteType } from '../types/enums';
import { IVitals, VitalsSchema } from './triage.model';

export interface INursingNote extends Document {
  admission: Types.ObjectId;
  patient: Types.ObjectId;
  nurse: Types.ObjectId;
  type: NursingNoteType;
  note?: string;
  vitals?: IVitals;
  fluidIntakeMl?: number;
  fluidOutputMl?: number;
  createdAt: Date;
  updatedAt: Date;
}

const NursingNoteSchema = new Schema<INursingNote>(
  {
    admission: { type: Schema.Types.ObjectId, ref: 'Admission', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    nurse: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    type: { type: String, enum: Object.values(NursingNoteType), default: NursingNoteType.NURSING_NOTE },
    note: { type: String },
    vitals: { type: VitalsSchema },
    fluidIntakeMl: { type: Number },
    fluidOutputMl: { type: Number }
  },
  {
    timestamps: true
  }
);

NursingNoteSchema.index({ admission: 1, createdAt: -1 });

export const NursingNote = model<INursingNote>('NursingNote', NursingNoteSchema);
