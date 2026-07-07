import { Staff, IStaff } from '../models/staff.model';
import { BaseRepository } from './base.repository';
import { Result } from '../helpers/result.helpers';
import { mongoErrorHandler } from '../helpers/db.helper';

export class StaffRepository extends BaseRepository<IStaff> {
  async findByEmail(email: string): Promise<Result<IStaff | null>> {
    try {
      const staff = await this.model.findOne({ email: email.toLowerCase() }).exec();
      return { value: staff };
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }
}

export const staffRepository = new StaffRepository(Staff);
