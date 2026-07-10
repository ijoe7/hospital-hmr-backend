import { httpStatus } from '../helpers/httpStatus.utils';
import { Result } from '../helpers/result.helpers';
import { AppError } from '../helpers/http.helpers';
import { generateHospitalNumber } from '../helpers/hospitalNumber.helper';
import { parsePagination, PaginatedResult } from '../helpers/pagination.helper';
import { patientRepository } from '../repositories/patient.repository';
import { IPatient } from '../models/patient.model';
import { RegisterPatientDto } from '../dtos/patient.dto';

class PatientService {
  async register(data: RegisterPatientDto, staffId: string): Promise<Result<IPatient>> {
    const hospitalNumber = await generateHospitalNumber();
    if (hospitalNumber.err || !hospitalNumber.value) {
      return Result.error(hospitalNumber.err || new Error('Failed to generate hospital number'));
    }

    return patientRepository.create({
      ...data,
      hospitalNumber: hospitalNumber.value,
      registeredBy: staffId
    });
  }

  async search(term: string): Promise<Result<IPatient[]>> {
    if (!term || !term.trim()) {
      return Result.error(new AppError('Search term is required'));
    }
    return patientRepository.search(term);
  }

  async getById(id: string): Promise<Result<IPatient>> {
    const found = await patientRepository.findById(id);
    if (found.err) return Result.error(found.err);
    if (!found.value) return Result.error(new AppError('Patient not found', httpStatus.notFound));
    return Result.value(found.value);
  }

  async list(query: Record<string, any>): Promise<Result<PaginatedResult<IPatient>>> {
    return patientRepository.paginate({ isActive: true }, parsePagination(query));
  }

  async update(id: string, data: Partial<IPatient>): Promise<Result<IPatient>> {
    const updated = await patientRepository.updateById(id, data);
    if (updated.err) return Result.error(updated.err);
    if (!updated.value) return Result.error(new AppError('Patient not found', httpStatus.notFound));
    return Result.value(updated.value);
  }
}

export const patientService = new PatientService();
