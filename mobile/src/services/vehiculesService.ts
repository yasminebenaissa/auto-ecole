import { api, data } from './api';
import { Vehicule } from '../types';

export const vehiculesService = {
  list: () => data<Vehicule[]>(api.get('/vehicules')),
  get: (id: number) => data<Vehicule>(api.get(`/vehicules/${id}`)),
  create: (body: Record<string, unknown>) => data<Vehicule>(api.post('/vehicules', body)),
  update: (id: number, body: Record<string, unknown>) => data<Vehicule>(api.put(`/vehicules/${id}`, body)),
  remove: (id: number) => data<{ message: string }>(api.delete(`/vehicules/${id}`)),
};
