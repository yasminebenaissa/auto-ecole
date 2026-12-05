import React from 'react';
import { Image, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Badge, Card, CustomButton, Header, Screen, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { incidentsService } from '../../services/miscService';
import { fmtDate, STATUS } from '../../utils/format';

export default function IncidentsScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, loading, error, reload } = useApi(() => incidentsService.list());
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Incidents véhicules" />
      <CustomButton title="Signaler un incident" icon="warning-outline" onPress={() => nav.navigate('NouvelIncident')} />
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!data?.length}
        empty={{ icon: 'shield-checkmark-outline', title: 'Aucun incident', message: 'Aucun incident signalé pour le moment.' }}>
        <View style={{ gap: 10 }}>
          {(data ?? []).map((i) => (
            <Card key={i.id} style={{ gap: spacing.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <T v="bodyStrong">{i.type} · {i.vehicule_nom}</T><Badge label={STATUS[i.statut].label} color={STATUS[i.statut].color} />
              </View>
              <T color={colors.textSecondary}>{i.description}</T>
              {i.photo_url && <Image source={{ uri: i.photo_url }} style={{ width: '100%', height: 150, borderRadius: 12 }} resizeMode="cover" />}
              <T v="caption" color={colors.textSecondary}>{i.immatriculation} · {fmtDate(i.date_incident)} · {i.moniteur_nom}</T>
            </Card>))}
        </View>
      </Async>
    </Screen>
  );
}
