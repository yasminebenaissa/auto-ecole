import { api, data, Params } from './api';
import { Person } from '../types';

export const elevesService = {
  list: (params?: Params) => data<Person[]>(api.get('/eleves', { params })),
  get: (id: number) => data<Person>(api.get(`/eleves/${id}`)),
  me: () => data<Person>(api.get('/eleves/me')),
  create: (body: Record<string, unknown>) => data<Person>(api.post('/eleves', body)),
  update: (id: number, body: Record<string, unknown>) => data<Person>(api.put(`/eleves/${id}`, body)),
  remove: (id: number) => data<{ message: string }>(api.delete(`/eleves/${id}`)),
};
