import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Async, CustomButton, Header, Screen, SearchBar, StudentCard } from '../../components';
import { useApi } from '../../hooks/useApi';
import { moniteursService } from '../../services/moniteursService';

export default function AdminMoniteurs() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useApi(() => moniteursService.list());
  const list = (data ?? []).filter((m) => `${m.prenom} ${m.nom} ${m.email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Moniteurs" subtitle={data ? `${data.length} moniteur(s)` : undefined} />
      <CustomButton title="Ajouter un moniteur" icon="person-add-outline" onPress={() => nav.navigate('UserForm', { kind: 'moniteur' })} />
      <SearchBar value={q} onChangeText={setQ} placeholder="Rechercher un moniteur…" />
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!list.length} empty={{ icon: 'school-outline', title: 'Aucun moniteur' }}>
        <View style={{ gap: 10 }}>
          {list.map((m) => <StudentCard key={m.id} person={m} subtitle={`${m.nb_eleves} élève(s) · ${m.nb_seances} séance(s) réalisée(s)`} onPress={() => nav.navigate('MoniteurDetail', { id: m.id })} />)}
        </View>
      </Async>
    </Screen>
  );
}
