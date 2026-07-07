import { Triage, ITriage } from '../models/triage.model';
import { BaseRepository } from './base.repository';

export class TriageRepository extends BaseRepository<ITriage> { }

export const triageRepository = new TriageRepository(Triage);
