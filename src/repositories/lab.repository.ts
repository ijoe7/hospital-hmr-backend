import { LabOrder, ILabOrder } from '../models/labOrder.model';
import { LabResult, ILabResult } from '../models/labResult.model';
import { BaseRepository } from './base.repository';

export class LabOrderRepository extends BaseRepository<ILabOrder> { }
export class LabResultRepository extends BaseRepository<ILabResult> { }

export const labOrderRepository = new LabOrderRepository(LabOrder);
export const labResultRepository = new LabResultRepository(LabResult);
