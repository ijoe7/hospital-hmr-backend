import { Model, Document, QueryFilter, UpdateQuery } from 'mongoose';
import { Result } from '../helpers/result.helpers';
import { mongoErrorHandler } from '../helpers/db.helper';
import { PaginationOptions, PaginatedResult, buildPaginatedResult } from '../helpers/pagination.helper';

export class BaseRepository<T extends Document> {
  constructor(protected readonly model: Model<T>) { }

  // Accepts plain objects — Mongoose casts string ids to ObjectIds on save
  async create(data: Record<string, any>): Promise<Result<T>> {
    try {
      const doc = new this.model(data);
      await doc.save();
      return Result.value(doc);
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }

  async findById(id: string): Promise<Result<T | null>> {
    try {
      const doc = await this.model.findById(id).exec();
      return { value: doc };
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }

  async findOne(filter: QueryFilter<T>): Promise<Result<T | null>> {
    try {
      const doc = await this.model.findOne(filter).exec();
      return { value: doc };
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }

  async findAll(filter: QueryFilter<T> = {}): Promise<Result<T[]>> {
    try {
      const docs = await this.model.find(filter).exec();
      return Result.value(docs);
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }

  async updateById(id: string, update: UpdateQuery<T>): Promise<Result<T | null>> {
    try {
      const doc = await this.model.findByIdAndUpdate(id, update, { new: true, runValidators: true }).exec();
      return { value: doc };
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }

  async deleteById(id: string): Promise<Result<boolean>> {
    try {
      const result = await this.model.deleteOne({ _id: id }).exec();
      return Result.value(result.deletedCount === 1);
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }

  async paginate(filter: QueryFilter<T>, options: PaginationOptions): Promise<Result<PaginatedResult<T>>> {
    try {
      const [items, total] = await Promise.all([
        this.model.find(filter).sort(options.sort).skip(options.skip).limit(options.limit).exec(),
        this.model.countDocuments(filter).exec()
      ]);
      return Result.value(buildPaginatedResult(items, total, options));
    } catch (error) {
      return Result.error(mongoErrorHandler.handleMongoError(error));
    }
  }
}
