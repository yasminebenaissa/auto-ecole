import { api, data } from './api';
import { Person } from '../types';

export const moniteursService = {
  list: () => data<Person[]>(api.get('/moniteurs')),
  get: (id: number) => data<Person>(api.get(`/moniteurs/${id}`)),
  me: () => data<Person>(api.get('/moniteurs/me')),
  create: (body: Record<string, unknown>) => data<Person>(api.post('/moniteurs', body)),
  update: (id: number, body: Record<string, unknown>) => data<Person>(api.put(`/moniteurs/${id}`, body)),
  assign: (id: number, eleve_ids: number[]) => data<{ message: string }>(api.post(`/moniteurs/${id}/eleves`, { eleve_ids })),
  remove: (id: number) => data<{ message: string }>(api.delete(`/moniteurs/${id}`)),
};
