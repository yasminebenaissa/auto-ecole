import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Async, Header, Screen, SearchBar, StudentCard } from '../../components';
import { useApi, useDebounce } from '../../hooks/useApi';
import { elevesService } from '../../services/elevesService';

export default function ElevesScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [q, setQ] = useState('');
  const dq = useDebounce(q);
  const { data, loading, error, reload } = useApi(() => elevesService.list({ q: dq || undefined }), [dq]);
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Mes élèves" subtitle={data ? `${data.length} élève(s)` : undefined} />
      <SearchBar value={q} onChangeText={setQ} placeholder="Rechercher par nom…" />
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!data?.length}
        empty={{ icon: 'people-outline', title: 'Aucun élève', message: q ? 'Aucun résultat pour cette recherche.' : "Aucun élève ne vous est encore affecté." }}>
        <View style={{ gap: 10 }}>
          {(data ?? []).map((e) => <StudentCard key={e.id} person={e} progression={e.progression} subtitle={`${e.seances_effectuees}/${e.seances_prevues} séances`} onPress={() => nav.navigate('EleveDetail', { id: e.id })} />)}
        </View>
      </Async>
    </Screen>
  );
}
