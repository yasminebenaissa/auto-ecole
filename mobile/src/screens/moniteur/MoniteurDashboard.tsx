import React from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Header, NotificationCard, ReservationCard, Screen, SectionTitle, StatCard, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { dashboardService } from '../../services/miscService';
import { useAppSelector } from '../../store';
import { Notif, Reservation } from '../../types';

type Data = { nb_eleves: number; terminees: number; a_venir: number; note_moyenne: number | null; seances_jour: Reservation[]; prochaine: Reservation | null; notifications: Notif[] };

export default function MoniteurDashboard() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const user = useAppSelector((s) => s.auth.user)!;
  const { data, loading, error, reload } = useApi(() => dashboardService.get<Data>());
  const go = (id: number) => nav.navigate('ReservationDetail', { id });
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title={`Bonjour ${user.prenom}`} subtitle="Votre journée en un coup d'œil"
        right={<Pressable onPress={() => nav.navigate('Notifications')} hitSlop={10}><Ionicons name="notifications-outline" size={26} color={colors.night} /></Pressable>} />
      <Async loading={loading && !data} error={error} onRetry={reload}>
        {data && (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
              <StatCard icon="people" label="Élèves" value={data.nb_eleves} onPress={() => nav.navigate('Élèves')} />
              <StatCard icon="today" label="Séances du jour" value={data.seances_jour.length} color={colors.warning} onPress={() => nav.navigate('Planning')} />
              <StatCard icon="checkmark-done" label="Séances réalisées" value={data.terminees} color={colors.success} />
              <StatCard icon="star" label="Note moyenne" value={data.note_moyenne ? `${data.note_moyenne}/5` : '—'} color={colors.warning} />
            </View>
            <SectionTitle title="Prochaine séance" />
            {data.prochaine ? <ReservationCard r={data.prochaine} role="MONITEUR" onPress={() => go(data.prochaine!.id)} /> : <T color={colors.textSecondary}>Aucune séance à venir.</T>}
            <SectionTitle title="Planning du jour" action="Planning" onAction={() => nav.navigate('Planning')} />
            {data.seances_jour.length ? data.seances_jour.map((r) => <ReservationCard key={r.id} r={r} role="MONITEUR" onPress={() => go(r.id)} />) : <T color={colors.textSecondary}>Aucune séance aujourd'hui.</T>}
            <SectionTitle title="Notifications" action="Tout voir" onAction={() => nav.navigate('Notifications')} />
            {data.notifications.length ? data.notifications.map((n) => <NotificationCard key={n.id} n={n} onPress={() => nav.navigate('Notifications')} />) : <T color={colors.textSecondary}>Aucune notification.</T>}
          </>)}
      </Async>
    </Screen>
  );
}
