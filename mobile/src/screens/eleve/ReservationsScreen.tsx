import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Async, CustomButton, Header, ReservationCard, Screen, SegmentedTabs } from '../../components';
import { useApi } from '../../hooks/useApi';
import { reservationsService } from '../../services/reservationsService';

type Tab = 'avenir' | 'terminees' | 'annulees';
const TABS: { key: Tab; label: string }[] = [{ key: 'avenir', label: 'À venir' }, { key: 'terminees', label: 'Terminées' }, { key: 'annulees', label: 'Annulées' }];

export default function ReservationsScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [tab, setTab] = useState<Tab>('avenir');
  const { data, loading, error, reload } = useApi(() => reservationsService.list({ order: 'desc' }));
  const now = Date.now();
  const list = (data ?? []).filter((r) => {
    const past = +new Date(r.date_fin) < now;
    if (tab === 'annulees') return r.statut === 'ANNULEE';
    if (tab === 'terminees') return r.statut === 'TERMINEE' || (past && r.statut !== 'ANNULEE');
    return !past && ['EN_ATTENTE', 'CONFIRMEE'].includes(r.statut);
  });
  if (tab === 'avenir') list.reverse();
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Mes réservations" />
      <CustomButton title="Nouvelle réservation" icon="add" onPress={() => nav.navigate('NouvelleReservation')} />
      <SegmentedTabs tabs={TABS} value={tab} onChange={setTab} />
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!list.length}
        empty={{ icon: 'calendar-outline', title: 'Aucune réservation', message: tab === 'avenir' ? 'Réservez votre prochaine séance.' : 'Rien à afficher dans cette catégorie.' }}>
        <View style={{ gap: 10 }}>{list.map((r) => <ReservationCard key={r.id} r={r} role="ELEVE" onPress={() => nav.navigate('ReservationDetail', { id: r.id })} />)}</View>
      </Async>
    </Screen>
  );
}
