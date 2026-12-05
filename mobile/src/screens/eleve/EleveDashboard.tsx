import React from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Card, CustomButton, DashboardCard, EmptyState, Header, NotificationCard, ProgressBar, ReservationCard, Screen, SectionTitle, StatCard, T, UserAvatar } from '../../components';
import { useApi } from '../../hooks/useApi';
import { dashboardService } from '../../services/miscService';
import { useAppSelector } from '../../store';
import { Notif, Person, Reservation } from '../../types';

type Data = { eleve: Person; prochaine: Reservation | null; notifications: Notif[] };

export default function EleveDashboard() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const user = useAppSelector((s) => s.auth.user)!;
  const { data, loading, error, reload } = useApi(() => dashboardService.get<Data>());
  const e = data?.eleve;
  const restantes = e ? Math.max((e.seances_prevues ?? 0) - (e.seances_effectuees ?? 0), 0) : 0;
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title={`Bonjour ${user.prenom} 👋`} subtitle="Prêt pour votre prochaine séance ?"
        right={<Pressable onPress={() => nav.navigate('Profil')}><UserAvatar name={`${user.prenom} ${user.nom}`} uri={user.photo_url} size={48} /></Pressable>} />
      <Async loading={loading && !data} error={error} onRetry={reload}>
        {data && e && (
          <>
            <Card style={{ backgroundColor: colors.night, gap: spacing.sm }}>
              <T color="#94A3B8">Progression globale</T>
              <T v="h1" color={colors.white}>{e.progression} %</T>
              <ProgressBar value={e.progression ?? 0} color={colors.primary} height={10} />
            </Card>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <StatCard icon="checkmark-done" label="Séances effectuées" value={e.seances_effectuees ?? 0} color={colors.success} />
              <StatCard icon="hourglass-outline" label="Séances restantes" value={restantes} color={colors.warning} />
            </View>
            <SectionTitle title="Prochaine séance" />
            {data.prochaine ? <ReservationCard r={data.prochaine} role="ELEVE" onPress={() => nav.navigate('ReservationDetail', { id: data.prochaine!.id })} /> : (
              <Card><EmptyState icon="calendar-outline" title="Aucune séance prévue" message="Réservez votre prochain cours de conduite." actionLabel="Réserver une séance" onAction={() => nav.navigate('NouvelleReservation')} /></Card>)}
            <CustomButton title="Réserver une séance" icon="add-circle-outline" onPress={() => nav.navigate('NouvelleReservation')} />
            <SectionTitle title="Accès rapide" />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <DashboardCard icon="calendar" label="Réservations" onPress={() => nav.navigate('Réservations')} />
              <DashboardCard icon="book" label="Livret" onPress={() => nav.navigate('Livret')} />
              <DashboardCard icon="time" label="Historique" onPress={() => nav.navigate('Historique')} />
              <DashboardCard icon="person" label="Profil" onPress={() => nav.navigate('Profil')} />
            </View>
            <SectionTitle title="Notifications récentes" action="Tout voir" onAction={() => nav.navigate('Notifications')} />
            {data.notifications.length ? data.notifications.map((n) => <NotificationCard key={n.id} n={n} onPress={() => nav.navigate('Notifications')} />) : <T color={colors.textSecondary}>Aucune notification.</T>}
          </>)}
      </Async>
    </Screen>
  );
}
