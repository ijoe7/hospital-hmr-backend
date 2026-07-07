import { Schema, model, Document, Types } from 'mongoose';
import { RadiologyStudyType, RadiologyOrderStatus, PaymentStatus } from '../types/enums';

export interface IRadiologyReport {
  findings: string;
  impression: string;
  reportedBy: Types.ObjectId;
  reportedAt: Date;
}

export interface IAttachment {
  url: string;
  publicId: string;
  fileName: string;
  uploadedAt: Date;
}

export interface IRadiologyOrder extends Document {
  encounter: Types.ObjectId;
  patient: Types.ObjectId;
  orderedBy: Types.ObjectId;
  studyType: RadiologyStudyType;
  bodyPart: string;
  clinicalIndication: string;
  status: RadiologyOrderStatus;
  paymentStatus: PaymentStatus;
  invoice?: Types.ObjectId;
  price: number;
  report?: IRadiologyReport;
  attachments: IAttachment[];
  createdAt: Date;
  updatedAt: Date;
}

const RadiologyReportSchema = new Schema<IRadiologyReport>(
  {
    findings: { type: String, required: true },
    impression: { type: String, required: true },
    reportedBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    reportedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const AttachmentSchema = new Schema<IAttachment>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    fileName: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const RadiologyOrderSchema = new Schema<IRadiologyOrder>(
  {
    encounter: { type: Schema.Types.ObjectId, ref: 'Encounter', required: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    orderedBy: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    studyType: { type: String, enum: Object.values(RadiologyStudyType), required: true },
    bodyPart: { type: String, required: true },
    clinicalIndication: { type: String, required: true },
    status: { type: String, enum: Object.values(RadiologyOrderStatus), default: RadiologyOrderStatus.AWAITING_PAYMENT },
    paymentStatus: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
    invoice: { type: Schema.Types.ObjectId, ref: 'Invoice' },
    price: { type: Number, required: true, min: 0 },
    report: { type: RadiologyReportSchema },
    attachments: { type: [AttachmentSchema], default: [] }
  },
  {
    timestamps: true
  }
);

RadiologyOrderSchema.index({ encounter: 1 });
RadiologyOrderSchema.index({ status: 1 });

export const RadiologyOrder = model<IRadiologyOrder>('RadiologyOrder', RadiologyOrderSchema);
