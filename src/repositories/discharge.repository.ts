import { DischargeSummary, IDischargeSummary } from '../models/dischargeSummary.model';
import { BaseRepository } from './base.repository';

export class DischargeRepository extends BaseRepository<IDischargeSummary> { }

export const dischargeRepository = new DischargeRepository(DischargeSummary);
