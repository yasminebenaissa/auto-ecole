import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Badge, BarChart, Card, Chips, CustomButton, CustomModal, Screen, SectionTitle, SegmentedTabs, StatCard, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { paiementsService } from '../../services/miscService';
import { getErrorMessage } from '../../services/api';
import { Paiement } from '../../types';
import { fmtDate, money, STATUS } from '../../utils/format';
import { info } from '../../utils/ui';

type F = 'ALL' | 'PAYE' | 'EN_ATTENTE' | 'REFUSE';

export default function PaiementsScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [f, setF] = useState<F>('ALL');
  const [sel, setSel] = useState<Paiement | null>(null);
  const stats = useApi(() => paiementsService.stats());
  const list = useApi(() => paiementsService.list({ statut: f === 'ALL' ? undefined : f }), [f]);
  const change = async (statut: string) => {
    try { await paiementsService.update(sel!.id, statut); setSel(null); list.reload(); stats.reload(); } catch (e) { info('Erreur', getErrorMessage(e)); }
  };
  return (
    <Screen top={false} onRefresh={() => { list.reload(); stats.reload(); }} refreshing={false}>
      <CustomButton title="Enregistrer un paiement" icon="add" onPress={() => nav.navigate('PaiementForm')} />
      <Async loading={stats.loading && !stats.data} error={stats.error} onRetry={stats.reload}>
        {stats.data && (
          <>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <StatCard icon="cash" label="Encaissé" value={money(stats.data.encaisse)} color={colors.success} />
              <StatCard icon="hourglass" label="En attente" value={money(stats.data.en_attente)} color={colors.warning} />
            </View>
            {stats.data.mensuel.length > 0 && <><SectionTitle title="Encaissements par mois (DT)" /><Card><BarChart data={stats.data.mensuel} color={colors.success} /></Card></>}
          </>)}
      </Async>
      <SectionTitle title="Historique des paiements" />
      <SegmentedTabs tabs={[{ key: 'ALL', label: 'Tous' }, { key: 'PAYE', label: 'Payés' }, { key: 'EN_ATTENTE', label: 'En attente' }, { key: 'REFUSE', label: 'Refusés' }]} value={f} onChange={setF} />
      <Async loading={list.loading && !list.data} error={list.error} onRetry={list.reload} isEmpty={!list.data?.length} empty={{ icon: 'cash-outline', title: 'Aucun paiement' }}>
        <View style={{ gap: 10 }}>
          {(list.data ?? []).map((p) => (
            <Pressable key={p.id} onPress={() => setSel(p)}>
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <View style={{ flex: 1 }}><T v="bodyStrong">{p.eleve_nom}</T><T v="caption" color={colors.textSecondary}>{fmtDate(p.created_at)} · {p.methode ?? '—'}</T></View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}><T v="bodyStrong">{money(p.montant)}</T><Badge label={STATUS[p.statut].label} color={STATUS[p.statut].color} /></View>
              </Card>
            </Pressable>))}
        </View>
      </Async>
      <CustomModal visible={!!sel} onClose={() => setSel(null)} title="Statut du paiement">
        <T color={colors.textSecondary}>{sel?.eleve_nom} — {sel ? money(sel.montant) : ''}</T>
        <Chips options={[{ value: 'PAYE', label: 'Payé' }, { value: 'EN_ATTENTE', label: 'En attente' }, { value: 'REFUSE', label: 'Refusé' }]} value={sel?.statut ?? null} onChange={change} />
      </CustomModal>
    </Screen>
  );
}
