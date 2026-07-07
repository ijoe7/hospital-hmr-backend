import { Admission, IAdmission } from '../models/admission.model';
import { Ward, IWard } from '../models/ward.model';
import { Bed, IBed } from '../models/bed.model';
import { BaseRepository } from './base.repository';

export class AdmissionRepository extends BaseRepository<IAdmission> { }
export class WardRepository extends BaseRepository<IWard> { }
export class BedRepository extends BaseRepository<IBed> { }

export const admissionRepository = new AdmissionRepository(Admission);
export const wardRepository = new WardRepository(Ward);
export const bedRepository = new BedRepository(Bed);
