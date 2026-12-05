import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { theme } from '../../constants/theme';
import { Role, Reservation, Person, Vehicule, Notif, CompetenceLivret } from '../../types';
import { fmtDateTime, fmtDate, fmtTime, STATUS, LEVELS } from '../../utils/format';
import { T } from '../common/Text';
import { IconName } from '../common/CustomButton';
import { UserAvatar } from '../common/UserAvatar';
import { Badge, ProgressBar } from '../common/ui';

export function Card({ children, onPress, style }: { children: React.ReactNode; onPress?: () => void; style?: object }) {
  const base = { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, ...theme.shadows.card };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return <Pressable onPress={onPress} style={({ pressed }) => [base, style, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}>{children}</Pressable>;
}

export function StatCard({ icon, label, value, color = colors.primary, onPress }: { icon: IconName; label: string; value: string | number; color?: string; onPress?: () => void }) {
  return (
    <Card onPress={onPress} style={{ flex: 1, minWidth: '45%', gap: spacing.sm }}>
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: color + '1A', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <T v="h2">{value}</T>
      <T v="caption" color={colors.textSecondary}>{label}</T>
    </Card>
  );
}

export function DashboardCard({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ width: '23%', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={26} color={colors.primary} />
      </View>
      <T v="caption" center numberOfLines={2}>{label}</T>
    </Pressable>
  );
}

export function ReservationCard({ r, role, onPress }: { r: Reservation; role: Role; onPress?: () => void }) {
  const st = STATUS[r.statut];
  const d = new Date(r.date_debut);
  return (
    <Card onPress={onPress} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
      <View style={{ width: 54, paddingVertical: 8, borderRadius: radius.md, backgroundColor: colors.primaryLight, alignItems: 'center' }}>
        <T v="h2" color={colors.primary}>{d.getDate()}</T>
        <T v="caption" color={colors.primary} style={{ textTransform: 'uppercase' }}>{d.toLocaleDateString('fr-FR', { month: 'short' })}</T>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="bodyStrong">{fmtTime(r.date_debut)} – {fmtTime(r.date_fin)}</T>
        {role !== 'ELEVE' && <T color={colors.textSecondary}>Élève : {r.eleve_nom}</T>}
        {role !== 'MONITEUR' && <T color={colors.textSecondary}>Moniteur : {r.moniteur_nom}</T>}
        <T v="caption" color={colors.textSecondary}>{r.vehicule_nom ? `${r.vehicule_nom} · ${r.immatriculation}` : 'Véhicule non affecté'}</T>
      </View>
      <Badge label={st.label} color={st.color} />
    </Card>
  );
}

export function StudentCard({ person, subtitle, progression, right, onPress }: { person: Pick<Person, 'nom' | 'prenom' | 'photo_url'> & { actif?: boolean }; subtitle?: string; progression?: number; right?: React.ReactNode; onPress?: () => void }) {
  const name = `${person.prenom} ${person.nom}`;
  return (
    <Card onPress={onPress} style={{ gap: spacing.sm, opacity: person.actif === false ? 0.6 : 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <UserAvatar name={name} uri={person.photo_url} size={46} />
        <View style={{ flex: 1 }}>
          <T v="bodyStrong">{name}</T>
          {subtitle && <T v="caption" color={colors.textSecondary}>{subtitle}</T>}
        </View>
        {person.actif === false && <Badge label="Désactivé" color={colors.danger} />}
        {right}
      </View>
      {progression !== undefined && <View style={{ gap: 4 }}><ProgressBar value={progression} /><T v="caption" color={colors.textSecondary}>Progression : {progression} %</T></View>}
    </Card>
  );
}

export function VehicleCard({ v, onPress }: { v: Vehicule; onPress?: () => void }) {
  const st = STATUS[v.etat];
  return (
    <Card onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="car-sport" size={24} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <T v="bodyStrong">{v.marque} {v.modele}</T>
        <T v="caption" color={colors.textSecondary}>{v.immatriculation} · {v.disponible ? 'Disponible' : 'Indisponible'}{v.nb_incidents ? ` · ${v.nb_incidents} incident(s)` : ''}</T>
      </View>
      <Badge label={st.label} color={st.color} />
    </Card>
  );
}

const NOTIF_ICON: Record<string, IconName> = { RESERVATION: 'calendar', EVALUATION: 'star', INCIDENT: 'warning' };
export function NotificationCard({ n, onPress }: { n: Notif; onPress?: () => void }) {
  return (
    <Card onPress={onPress} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', backgroundColor: n.lue ? colors.white : colors.primaryLight }}>
      <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={NOTIF_ICON[n.type] ?? 'notifications'} size={19} color={colors.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="bodyStrong">{n.titre}</T>
        {n.message && <T color={colors.textSecondary}>{n.message}</T>}
        <T v="caption" color={colors.textSecondary}>{fmtDateTime(n.created_at)}</T>
      </View>
      {!n.lue && <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: colors.primary, marginTop: 6 }} />}
    </Card>
  );
}

export function LivretList({ items }: { items: CompetenceLivret[] }) {
  return (
    <View style={{ gap: spacing.md }}>
      {items.map((c) => (
        <Card key={c.competence_id} style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T v="bodyStrong" style={{ flex: 1 }}>{c.nom}</T>
            <Badge label={LEVELS[c.niveau]} color={c.niveau >= 3 ? colors.success : c.niveau > 0 ? colors.primary : colors.textSecondary} />
          </View>
          <ProgressBar value={c.niveau * 25} color={c.niveau >= 3 ? colors.success : colors.primary} />
          {c.evalue_le ? <T v="caption" color={colors.textSecondary}>Évalué le {fmtDate(c.evalue_le)}</T> : <T v="caption" color={colors.textSecondary}>Pas encore évalué</T>}
          {c.commentaire && <T color={colors.textSecondary}>« {c.commentaire} »</T>}
        </Card>))}
    </View>
  );
}
