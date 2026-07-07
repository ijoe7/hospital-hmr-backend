import { Prescription, IPrescription } from '../models/prescription.model';
import { Dispensing, IDispensing } from '../models/dispensing.model';
import { Drug, IDrug } from '../models/drug.model';
import { BaseRepository } from './base.repository';

export class PrescriptionRepository extends BaseRepository<IPrescription> { }
export class DispensingRepository extends BaseRepository<IDispensing> { }
export class DrugRepository extends BaseRepository<IDrug> { }

export const prescriptionRepository = new PrescriptionRepository(Prescription);
export const dispensingRepository = new DispensingRepository(Dispensing);
export const drugRepository = new DrugRepository(Drug);
