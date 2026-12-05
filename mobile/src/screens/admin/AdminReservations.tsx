import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Async, Chips, CustomButton, CustomCalendar, CustomModal, Header, ReservationCard, Screen, SearchBar, SegmentedTabs, T } from '../../components';
import { colors } from '../../constants/colors';
import { useApi } from '../../hooks/useApi';
import { reservationsService } from '../../services/reservationsService';
import { moniteursService } from '../../services/moniteursService';
import { Statut } from '../../types';
import { fmtLongDay } from '../../utils/format';

type F = 'ALL' | Statut;
const TABS: { key: F; label: string }[] = [{ key: 'ALL', label: 'Toutes' }, { key: 'EN_ATTENTE', label: 'En attente' }, { key: 'CONFIRMEE', label: 'Confirmées' }, { key: 'TERMINEE', label: 'Terminées' }, { key: 'ANNULEE', label: 'Annulées' }];

export default function AdminReservations() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [statut, setStatut] = useState<F>('ALL');
  const [mid, setMid] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [cal, setCal] = useState(false);
  const monitors = useApi(() => moniteursService.list());
  const { data, loading, error, reload } = useApi(() => reservationsService.list({ statut: statut === 'ALL' ? undefined : statut, moniteur_id: mid || undefined, date: date || undefined, order: 'desc' }), [statut, mid, date]);
  const list = (data ?? []).filter((r) => r.eleve_nom.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Réservations" subtitle={data ? `${list.length} résultat(s)` : undefined} />
      <SegmentedTabs tabs={TABS} value={statut} onChange={setStatut} />
      <SearchBar value={q} onChangeText={setQ} placeholder="Filtrer par élève…" />
      <Chips options={[{ value: 0, label: 'Tous moniteurs' }, ...(monitors.data ?? []).map((m) => ({ value: m.id, label: m.prenom }))]} value={mid} onChange={setMid} />
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <CustomButton small variant="secondary" icon="calendar-outline" title={date ? fmtLongDay(date) : 'Filtrer par date'} onPress={() => setCal(true)} />
        {date && <CustomButton small variant="ghost" title="Effacer" onPress={() => setDate(null)} />}
      </View>
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!list.length} empty={{ icon: 'calendar-outline', title: 'Aucune réservation', message: 'Aucun résultat pour ces filtres.' }}>
        <View style={{ gap: 10 }}>{list.map((r) => <ReservationCard key={r.id} r={r} role="ADMIN" onPress={() => nav.navigate('ReservationDetail', { id: r.id })} />)}</View>
      </Async>
      <CustomModal visible={cal} onClose={() => setCal(false)} title="Filtrer par date">
        <CustomCalendar value={date ?? undefined} onChange={(d) => { setDate(d); setCal(false); }} />
        <T v="caption" color={colors.textSecondary}>Touchez un jour pour filtrer.</T>
      </CustomModal>
    </Screen>
  );
}
