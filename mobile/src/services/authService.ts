import { api, data } from './api';
import { User } from '../types';

export const authService = {
  login: (body: { email: string; password: string }) => data<{ token: string; user: User }>(api.post('/auth/login', body)),
  register: (body: Record<string, string>) => data<{ token: string; user: User }>(api.post('/auth/register', body)),
  me: () => data<{ user: User }>(api.get('/auth/me')).then((r) => r.user),
  updateMe: (body: Partial<User>) => data<{ user: User }>(api.put('/auth/me', body)).then((r) => r.user),
  forgotPassword: (email: string) => data<{ message: string }>(api.post('/auth/forgot-password', { email })),
};
