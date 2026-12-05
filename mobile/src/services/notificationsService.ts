import { api, data } from './api';
import { Notif } from '../types';

export const notificationsService = {
  list: () => data<Notif[]>(api.get('/notifications')),
  read: (id: number) => data<{ message: string }>(api.put(`/notifications/${id}/read`)),
  readAll: () => data<{ message: string }>(api.put('/notifications/read-all')),
};
