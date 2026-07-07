import { AuditLog, IAuditLog } from '../models/auditLog.model';
import { BaseRepository } from './base.repository';

export class AuditLogRepository extends BaseRepository<IAuditLog> { }

export const auditLogRepository = new AuditLogRepository(AuditLog);
