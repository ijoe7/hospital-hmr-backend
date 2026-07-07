import { Patient, IPatient } from '../models/patient.model';
import { BaseRepository } from './base.repository';
import { Result } from '../helpers/result.helpers';
import { mongoErrorHandler } from '../helpers/db.helper';

export class PatientRepository extends BaseRepository<IPatient> {
  async findByHospitalNumber(hospitalNumber: string): Promise<Result<IPatient | null>> {
    try {
      const patient = await this.model.findOne({ hospitalNumber }).exec();
      return { value: patient };
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }

  async search(term: string): Promise<Result<IPatient[]>> {
    try {
      const regex = new RegExp(term.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const patients = await this.model
        .find({
          $or: [
            { hospitalNumber: regex },
            { firstName: regex },
            { lastName: regex },
            { phone: regex }
          ]
        })
        .limit(50)
        .exec();
      return Result.value(patients);
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }
}

export const patientRepository = new PatientRepository(Patient);
