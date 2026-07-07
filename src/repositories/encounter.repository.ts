import { Encounter, IEncounter } from '../models/encounter.model';
import { BaseRepository } from './base.repository';

export class EncounterRepository extends BaseRepository<IEncounter> { }

export const encounterRepository = new EncounterRepository(Encounter);
