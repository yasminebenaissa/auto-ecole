import React, { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Badge, Card, Chips, CustomButton, CustomModal, SectionTitle, Screen, T, VehicleCard } from '../../components';
import { useApi } from '../../hooks/useApi';
import { vehiculesService } from '../../services/vehiculesService';
import { incidentsService } from '../../services/miscService';
import { getErrorMessage } from '../../services/api';
import { Incident } from '../../types';
import { fmtDate, STATUS } from '../../utils/format';
import { info } from '../../utils/ui';

export default function VehiculeDetailScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const { id } = useRoute<any>().params; // eslint-disable-line @typescript-eslint/no-explicit-any
  const veh = useApi(() => vehiculesService.get(id), [id]);
  const inc = useApi(() => incidentsService.list({ vehicule_id: id }), [id]);
  const [sel, setSel] = useState<Incident | null>(null);
  const v = veh.data;
  const setStatut = async (statut: string) => {
    try { await incidentsService.update(sel!.id, statut); setSel(null); inc.reload(); } catch (e) { info('Erreur', getErrorMessage(e)); }
  };
  const quick = async (body: Record<string, unknown>) => { try { await vehiculesService.update(id, body); veh.reload(); } catch (e) { info('Erreur', getErrorMessage(e)); } };
  return (
    <Screen top={false} onRefresh={() => { veh.reload(); inc.reload(); }} refreshing={false}>
      <Async loading={veh.loading && !v} error={veh.error} onRetry={veh.reload}>
        {v && (
          <>
            <VehicleCard v={v} />
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <CustomButton title="Modifier" icon="create-outline" variant="secondary" style={{ flex: 1 }} onPress={() => nav.navigate('VehiculeForm', { id })} />
              <CustomButton title={v.disponible ? 'Rendre indisponible' : 'Rendre disponible'} variant="secondary" style={{ flex: 1 }} onPress={() => quick({ disponible: !v.disponible })} />
            </View>
            {v.etat !== 'BON' && <CustomButton title="Marquer en bon état" icon="checkmark-circle-outline" onPress={() => quick({ etat: 'BON' })} />}
          </>)}
      </Async>
      <SectionTitle title="Historique des incidents" />
      <Async loading={inc.loading && !inc.data} error={inc.error} onRetry={inc.reload} isEmpty={!inc.data?.length} empty={{ icon: 'shield-checkmark-outline', title: 'Aucun incident', message: 'Ce véhicule est sans incident.' }}>
        <View style={{ gap: 10 }}>
          {(inc.data ?? []).map((i) => (
            <Pressable key={i.id} onPress={() => setSel(i)}>
              <Card style={{ gap: spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T v="bodyStrong">{i.type}</T><Badge label={STATUS[i.statut].label} color={STATUS[i.statut].color} /></View>
                <T color={colors.textSecondary}>{i.description}</T>
                {i.photo_url && <Image source={{ uri: i.photo_url }} style={{ width: '100%', height: 140, borderRadius: 12 }} />}
                <T v="caption" color={colors.textSecondary}>{fmtDate(i.date_incident)} · signalé par {i.moniteur_nom}</T>
              </Card>
            </Pressable>))}
        </View>
      </Async>
      <CustomModal visible={!!sel} onClose={() => setSel(null)} title="Statut de l'incident">
        <T color={colors.textSecondary}>{sel?.type} — {sel?.description}</T>
        <Chips options={[{ value: 'OUVERT', label: 'Ouvert' }, { value: 'EN_COURS', label: 'En cours' }, { value: 'RESOLU', label: 'Résolu' }]} value={sel?.statut ?? null} onChange={setStatut} />
      </CustomModal>
    </Screen>
  );
}
