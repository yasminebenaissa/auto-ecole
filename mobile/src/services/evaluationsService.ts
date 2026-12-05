import { api, data } from './api';
import { CompetenceLivret } from '../types';

export const evaluationsService = {
  create: (body: { reservation_id: number; note_globale: number; commentaire?: string; competences: { competence_id: number; niveau: number; commentaire?: string }[] }) =>
    data<{ id: number; message: string }>(api.post('/evaluations', body)),
  competences: () => data<{ id: number; code: string; nom: string }[]>(api.get('/competences')),
  livretMe: () => data<CompetenceLivret[]>(api.get('/livret/me')),
  livretOf: (eleveId: number) => data<CompetenceLivret[]>(api.get(`/livret/${eleveId}`)),
};
