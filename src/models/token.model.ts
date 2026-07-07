import { Schema, model, Document } from 'mongoose';

export interface IToken extends Document {
  staff: Schema.Types.ObjectId;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TokenSchema = new Schema<IToken>(
  {
    staff: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    token: { type: String, required: true },
    expiresAt: { type: Date, required: true }
  },
  {
    timestamps: true
  }
);

// Auto-purge expired tokens
TokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Token = model<IToken>('Token', TokenSchema);
