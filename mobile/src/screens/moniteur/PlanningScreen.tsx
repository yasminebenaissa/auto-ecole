import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { Async, CustomButton, CustomCalendar, Header, ReservationCard, Screen, SegmentedTabs, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { reservationsService } from '../../services/reservationsService';
import { addDays, fmtLongDay, localDay, mondayOf, todayISO } from '../../utils/format';

export default function PlanningScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [mode, setMode] = useState<'jour' | 'semaine'>('jour');
  const [date, setDate] = useState(todayISO());
  const from = mode === 'jour' ? date : mondayOf(date);
  const to = mode === 'jour' ? date : addDays(from, 6);
  const { data, loading, error, reload } = useApi(() => reservationsService.list({ from, to }), [from, to]);
  const days = Array.from(new Set((data ?? []).map((r) => localDay(r.date_debut))));
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Planning" />
      <SegmentedTabs tabs={[{ key: 'jour', label: 'Jour' }, { key: 'semaine', label: 'Semaine' }]} value={mode} onChange={setMode} />
      <CustomCalendar value={date} onChange={setDate} />
      <CustomButton title="Modifier mes disponibilités" icon="time-outline" variant="secondary" onPress={() => nav.navigate('Disponibilites')} />
      <T v="h3">{mode === 'jour' ? fmtLongDay(date) : `Semaine du ${fmtLongDay(from)}`}</T>
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!data?.length}
        empty={{ icon: 'calendar-clear-outline', title: 'Aucune séance', message: 'Rien de prévu sur cette période.' }}>
        {days.map((d) => (
          <View key={d} style={{ gap: 10 }}>
            {mode === 'semaine' && <T v="bodyStrong" color={colors.primary} style={{ textTransform: 'capitalize' }}>{fmtLongDay(d)}</T>}
            {(data ?? []).filter((r) => localDay(r.date_debut) === d).map((r) => <ReservationCard key={r.id} r={r} role="MONITEUR" onPress={() => nav.navigate('ReservationDetail', { id: r.id })} />)}
          </View>))}
      </Async>
    </Screen>
  );
}
