import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { authService } from '../../services/authService';
import { getErrorMessage, setToken } from '../../services/api';
import { User } from '../../types';

interface AuthState { user: User | null; bootstrapped: boolean; onboardingSeen: boolean; loading: boolean; error: string | null }
const initialState: AuthState = { user: null, bootstrapped: false, onboardingSeen: false, loading: false, error: null };

const persist = async (token: string) => { setToken(token); await SecureStore.setItemAsync('token', token); };

// Au lancement : lit la session sauvegardée et la revalide auprès du serveur.
export const bootstrap = createAsyncThunk('auth/bootstrap', async () => {
  const [token, seen] = await Promise.all([SecureStore.getItemAsync('token'), SecureStore.getItemAsync('onboarding_done')]);
  let user: User | null = null;
  if (token) {
    setToken(token);
    try { user = await authService.me(); }
    catch (e) {
      setToken(null);
      if (axios.isAxiosError(e) && e.response?.status === 401) await SecureStore.deleteItemAsync('token');
    }
  }
  return { user, seen: !!seen };
});
export const login = createAsyncThunk('auth/login', async (b: { email: string; password: string }, { rejectWithValue }) => {
  try { const r = await authService.login(b); await persist(r.token); return r.user; } catch (e) { return rejectWithValue(getErrorMessage(e)); }
});
export const register = createAsyncThunk('auth/register', async (b: Record<string, string>, { rejectWithValue }) => {
  try { const r = await authService.register(b); await persist(r.token); return r.user; } catch (e) { return rejectWithValue(getErrorMessage(e)); }
});
export const logout = createAsyncThunk('auth/logout', async () => { setToken(null); await SecureStore.deleteItemAsync('token'); });
export const finishOnboarding = createAsyncThunk('auth/onboarding', async () => { await SecureStore.setItemAsync('onboarding_done', '1'); });

const slice = createSlice({
  name: 'auth', initialState,
  reducers: { setUser: (s, a: PayloadAction<User>) => { s.user = a.payload; }, clearError: (s) => { s.error = null; } },
  extraReducers: (b) => {
    b.addCase(bootstrap.fulfilled, (s, a) => { s.user = a.payload.user; s.onboardingSeen = a.payload.seen; s.bootstrapped = true; })
      .addCase(bootstrap.rejected, (s) => { s.bootstrapped = true; })
      .addCase(logout.fulfilled, (s) => { s.user = null; s.error = null; })
      .addCase(finishOnboarding.fulfilled, (s) => { s.onboardingSeen = true; });
    for (const t of [login, register]) {
      b.addCase(t.pending, (s) => { s.loading = true; s.error = null; })
        .addCase(t.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; })
        .addCase(t.rejected, (s, a) => { s.loading = false; s.error = (a.payload as string) ?? 'Erreur de connexion.'; });
    }
  },
});
export const { setUser, clearError } = slice.actions;
export default slice.reducer;
