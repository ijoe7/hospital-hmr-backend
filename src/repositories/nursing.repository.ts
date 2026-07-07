import { NursingNote, INursingNote } from '../models/nursingNote.model';
import { MedicationAdministration, IMedicationAdministration } from '../models/medicationAdministration.model';
import { BaseRepository } from './base.repository';

export class NursingNoteRepository extends BaseRepository<INursingNote> { }
export class MedicationAdministrationRepository extends BaseRepository<IMedicationAdministration> { }

export const nursingNoteRepository = new NursingNoteRepository(NursingNote);
export const medicationAdministrationRepository = new MedicationAdministrationRepository(MedicationAdministration);
