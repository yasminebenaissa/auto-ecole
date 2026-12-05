import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Async, CustomButton, Header, Screen, SearchBar, SegmentedTabs, StudentCard } from '../../components';
import { useApi, useDebounce } from '../../hooks/useApi';
import { elevesService } from '../../services/elevesService';

type F = 'all' | 'true' | 'false';

export default function AdminEleves() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [q, setQ] = useState('');
  const [f, setF] = useState<F>('all');
  const dq = useDebounce(q);
  const { data, loading, error, reload } = useApi(() => elevesService.list({ q: dq || undefined, actif: f === 'all' ? undefined : f }), [dq, f]);
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Élèves" subtitle={data ? `${data.length} résultat(s)` : undefined} />
      <CustomButton title="Ajouter un élève" icon="person-add-outline" onPress={() => nav.navigate('UserForm', { kind: 'eleve' })} />
      <SearchBar value={q} onChangeText={setQ} placeholder="Nom, prénom ou email…" />
      <SegmentedTabs tabs={[{ key: 'all', label: 'Tous' }, { key: 'true', label: 'Actifs' }, { key: 'false', label: 'Désactivés' }]} value={f} onChange={setF} />
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!data?.length} empty={{ icon: 'people-outline', title: 'Aucun élève', message: 'Aucun résultat pour ces critères.' }}>
        <View style={{ gap: 10 }}>
          {(data ?? []).map((e) => <StudentCard key={e.id} person={e} progression={e.progression} subtitle={`${e.email} · Moniteur : ${e.moniteur_nom ?? '—'}`} onPress={() => nav.navigate('EleveDetail', { id: e.id })} />)}
        </View>
      </Async>
    </Screen>
  );
}
