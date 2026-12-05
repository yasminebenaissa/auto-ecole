import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getErrorMessage } from '../services/api';

// Charge des données à l'ouverture de l'écran, au retour sur l'écran et quand `deps` change.
export function useApi<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef(fn);
  ref.current = fn;
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await ref.current()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load, ...deps])); // eslint-disable-line react-hooks/exhaustive-deps
  return { data, loading, error, reload: load, setData };
}

export function useDebounce<T>(value: T, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t); }, [value, delay]);
  return v;
}
