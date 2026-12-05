import { api, data, Params } from './api';
import { Dispo, Incident, Paiement } from '../types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const dashboardService = { get: <T = any,>() => data<T>(api.get('/dashboard')) };

export const incidentsService = {
  list: (params?: Params) => data<Incident[]>(api.get('/incidents', { params })),
  create: (body: Record<string, unknown>) => data<Incident>(api.post('/incidents', body)),
  update: (id: number, statut: string) => data<Incident>(api.put(`/incidents/${id}`, { statut })),
};
export const paiementsService = {
  list: (params?: Params) => data<Paiement[]>(api.get('/paiements', { params })),
  stats: () => data<{ encaisse: number; en_attente: number; refuse: number; total: number; mensuel: { label: string; value: number }[] }>(api.get('/paiements/stats')),
  create: (body: Record<string, unknown>) => data<Paiement>(api.post('/paiements', body)),
  update: (id: number, statut: string) => data<Paiement>(api.put(`/paiements/${id}`, { statut })),
};
export const disponibilitesService = {
  get: (moniteur_id?: number) => data<Dispo[]>(api.get('/disponibilites', { params: { moniteur_id } })),
  save: (items: Dispo[], moniteur_id?: number) => data<{ message: string }>(api.put('/disponibilites', { items, moniteur_id })),
};
export const adminService = {
  params: () => data<Record<string, string>>(api.get('/parametres')),
  saveParams: (body: Record<string, string>) => data<Record<string, string>>(api.put('/parametres', body)),
  users: (q?: string) => data<{ id: number; email: string; role: string; nom: string; prenom: string; actif: boolean }[]>(api.get('/users', { params: { q } })),
  setActif: (id: number, actif: boolean) => data<{ message: string }>(api.put(`/users/${id}/actif`, { actif })),
};
