import { Counter } from '../models/counter.model';
import { Result } from './result.helpers';
import { mongoErrorHandler } from './db.helper';

async function nextSequence(key: string): Promise<number> {
  const counter = await Counter.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  ).exec();
  return counter.seq;
}

export async function generateHospitalNumber(): Promise<Result<string>> {
  try {
    const year = new Date().getFullYear();
    const seq = await nextSequence(`hospital_number_${year}`);
    return Result.value(`HN-${year}-${String(seq).padStart(6, '0')}`);
  } catch (error) {
    return Result.error(mongoErrorHandler.handleMongoError(error));
  }
}

export async function generateInvoiceNumber(): Promise<Result<string>> {
  try {
    const year = new Date().getFullYear();
    const seq = await nextSequence(`invoice_number_${year}`);
    return Result.value(`INV-${year}-${String(seq).padStart(6, '0')}`);
  } catch (error) {
    return Result.error(mongoErrorHandler.handleMongoError(error));
  }
}
