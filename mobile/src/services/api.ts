import axios, { AxiosError } from 'axios';
import { API_URL } from '../constants/config';

let token: string | null = null;
let onUnauthorized: (() => void) | null = null;
export const setToken = (t: string | null) => { token = t; };
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

export const api = axios.create({ baseURL: API_URL, timeout: 15000 });
api.interceptors.request.use((c) => { if (token) c.headers.Authorization = `Bearer ${token}`; return c; });
api.interceptors.response.use((r) => r, (e: AxiosError) => {
  if (e.response?.status === 401 && token) onUnauthorized?.(); // session expirée : déconnexion
  return Promise.reject(e);
});

export function getErrorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) return `Serveur injoignable (${API_URL}). Vérifiez votre connexion et que le backend est démarré.`;
    const d = e.response.data as { message?: string; errors?: { message: string }[] } | undefined;
    return d?.errors?.[0]?.message ?? d?.message ?? `Erreur serveur (${e.response.status}).`;
  }
  return e instanceof Error ? e.message : 'Une erreur est survenue.';
}
export const data = <T,>(p: Promise<{ data: T }>) => p.then((r) => r.data);
export type Params = Record<string, string | number | boolean | undefined>;
