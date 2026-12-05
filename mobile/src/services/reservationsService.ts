import { api, data, Params } from './api';
import { Reservation } from '../types';

export const reservationsService = {
  list: (params?: Params) => data<Reservation[]>(api.get('/reservations', { params })),
  get: (id: number) => data<Reservation>(api.get(`/reservations/${id}`)),
  slots: (moniteur_id: number, date: string) => data<string[]>(api.get('/reservations/slots', { params: { moniteur_id, date } })),
  create: (body: { moniteur_id: number; date_debut: string; eleve_id?: number; vehicule_id?: number }) => data<Reservation>(api.post('/reservations', body)),
  update: (id: number, body: Record<string, unknown>) => data<Reservation>(api.put(`/reservations/${id}`, body)),
  cancel: (id: number) => data<Reservation>(api.delete(`/reservations/${id}`)),
};
