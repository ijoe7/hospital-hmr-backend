import { Consultation, IConsultation } from '../models/consultation.model';
import { BaseRepository } from './base.repository';

export class ConsultationRepository extends BaseRepository<IConsultation> { }

export const consultationRepository = new ConsultationRepository(Consultation);
