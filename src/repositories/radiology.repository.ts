import { RadiologyOrder, IRadiologyOrder } from '../models/radiologyOrder.model';
import { BaseRepository } from './base.repository';

export class RadiologyRepository extends BaseRepository<IRadiologyOrder> { }

export const radiologyRepository = new RadiologyRepository(RadiologyOrder);
