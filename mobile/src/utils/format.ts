import { colors } from '../constants/colors';

export const pad = (n: number) => String(n).padStart(2, '0');
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISODate(new Date());
const parse = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (iso: string, n: number) => { const d = parse(iso); d.setDate(d.getDate() + n); return toISODate(d); };
export const mondayOf = (iso: string) => addDays(iso, -((parse(iso).getDay() + 6) % 7));
export const localDay = (iso: string) => toISODate(new Date(iso));
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
export const fmtLongDay = (day: string) => parse(day).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
export const fmtDateTime = (iso: string) => `${fmtDate(iso)} · ${fmtTime(iso)}`;
export const fmtMonth = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
export const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('');
export const minutes = (a: string, b: string) => Math.round((+new Date(b) - +new Date(a)) / 60000);
export const money = (n: number) => `${n.toLocaleString('fr-FR')} DT`;

export const STATUS: Record<string, { label: string; color: string }> = {
  EN_ATTENTE: { label: 'En attente', color: colors.warning }, CONFIRMEE: { label: 'Confirmée', color: colors.primary },
  TERMINEE: { label: 'Terminée', color: colors.success }, ANNULEE: { label: 'Annulée', color: colors.danger },
  OUVERT: { label: 'Ouvert', color: colors.danger }, EN_COURS: { label: 'En cours', color: colors.warning }, RESOLU: { label: 'Résolu', color: colors.success },
  PAYE: { label: 'Payé', color: colors.success }, REFUSE: { label: 'Refusé', color: colors.danger },
  BON: { label: 'Bon état', color: colors.success }, A_VERIFIER: { label: 'À vérifier', color: colors.warning }, EN_PANNE: { label: 'En panne', color: colors.danger },
};
export const LEVELS = ['Non évalué', 'Notions', 'En cours', 'Acquis', 'Maîtrisé'];
export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
