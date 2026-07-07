import { Token, IToken } from '../models/token.model';
import { BaseRepository } from './base.repository';
import { Result } from '../helpers/result.helpers';
import { mongoErrorHandler } from '../helpers/db.helper';

export class TokenRepository extends BaseRepository<IToken> {
  async findByToken(token: string): Promise<Result<IToken | null>> {
    try {
      const doc = await this.model.findOne({ token }).exec();
      return { value: doc };
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }

  async upsertForStaff(staffId: string, token: string, expiresAt: Date): Promise<Result<IToken>> {
    try {
      const doc = await this.model
        .findOneAndUpdate({ staff: staffId } as any, { token, expiresAt }, { upsert: true, new: true })
        .exec();
      return Result.value(doc as IToken);
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }

  async deleteByToken(token: string): Promise<Result<boolean>> {
    try {
      const result = await this.model.deleteOne({ token }).exec();
      return Result.value(result.deletedCount === 1);
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }
}

export const tokenRepository = new TokenRepository(Token);
