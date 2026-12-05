import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Async, CustomButton, Header, Screen, VehicleCard } from '../../components';
import { useApi } from '../../hooks/useApi';
import { vehiculesService } from '../../services/vehiculesService';

export default function VehiculesScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, loading, error, reload } = useApi(() => vehiculesService.list());
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Flotte automobile" subtitle={data ? `${data.length} véhicule(s)` : undefined} />
      <CustomButton title="Ajouter un véhicule" icon="add" onPress={() => nav.navigate('VehiculeForm')} />
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!data?.length} empty={{ icon: 'car-outline', title: 'Aucun véhicule', message: 'Ajoutez votre premier véhicule.', actionLabel: 'Ajouter', onAction: () => nav.navigate('VehiculeForm') }}>
        <View style={{ gap: 10 }}>{(data ?? []).map((v) => <VehicleCard key={v.id} v={v} onPress={() => nav.navigate('VehiculeDetail', { id: v.id })} />)}</View>
      </Async>
    </Screen>
  );
}
