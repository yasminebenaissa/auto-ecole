import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Card, CustomButton, LivretList, ProgressBar, ReservationCard, Screen, SectionTitle, StatCard, T, UserAvatar } from '../../components';
import { useApi } from '../../hooks/useApi';
import { elevesService } from '../../services/elevesService';
import { evaluationsService } from '../../services/evaluationsService';
import { reservationsService } from '../../services/reservationsService';
import { getErrorMessage } from '../../services/api';
import { useAppSelector } from '../../store';
import { confirmAction, info } from '../../utils/ui';

export default function EleveDetailScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const { id } = useRoute<any>().params; // eslint-disable-line @typescript-eslint/no-explicit-any
  const role = useAppSelector((s) => s.auth.user)!.role;
  const eleve = useApi(() => elevesService.get(id), [id]);
  const livret = useApi(() => evaluationsService.livretOf(id), [id]);
  const sessions = useApi(() => reservationsService.list({ eleve_id: id, order: 'desc' }), [id]);
  const [busy, setBusy] = useState(false);
  const e = eleve.data;
  const toggle = async () => {
    if (!e || !(await confirmAction(e.actif ? 'Désactiver le compte' : 'Réactiver le compte', `${e.prenom} ${e.nom}`))) return;
    setBusy(true);
    try { await elevesService.update(id, { actif: !e.actif }); eleve.reload(); } catch (x) { info('Erreur', getErrorMessage(x)); } finally { setBusy(false); }
  };
  return (
    <Screen top={false} onRefresh={() => { eleve.reload(); livret.reload(); sessions.reload(); }} refreshing={false}>
      <Async loading={eleve.loading && !e} error={eleve.error} onRetry={eleve.reload}>
        {e && (
          <>
            <Card style={{ alignItems: 'center', gap: spacing.xs }}>
              <UserAvatar name={`${e.prenom} ${e.nom}`} uri={e.photo_url} size={80} />
              <T v="h2">{e.prenom} {e.nom}</T>
              <T color={colors.textSecondary}>{e.email}{e.telephone ? ` · ${e.telephone}` : ''}</T>
              <T v="caption" color={colors.textSecondary}>Moniteur : {e.moniteur_nom ?? 'non affecté'}{e.actif ? '' : ' · compte désactivé'}</T>
            </Card>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <StatCard icon="checkmark-done" label="Séances effectuées" value={`${e.seances_effectuees}/${e.seances_prevues}`} color={colors.success} />
              <StatCard icon="trending-up" label="Progression" value={`${e.progression} %`} />
            </View>
            <ProgressBar value={e.progression ?? 0} />
            {role === 'MONITEUR' && <CustomButton title="Évaluer une séance" icon="star-outline" onPress={() => nav.navigate('Evaluation', { eleveId: e.id })} />}
            {role === 'ADMIN' && (
              <View style={{ flexDirection: 'row', gap: spacing.md }}>
                <CustomButton title="Modifier" icon="create-outline" variant="secondary" style={{ flex: 1 }} onPress={() => nav.navigate('UserForm', { kind: 'eleve', id: e.id })} />
                <CustomButton title={e.actif ? 'Désactiver' : 'Réactiver'} variant={e.actif ? 'danger' : 'primary'} loading={busy} style={{ flex: 1 }} onPress={toggle} />
              </View>)}
          </>)}
      </Async>
      <SectionTitle title="Livret d'apprentissage" />
      <Async loading={livret.loading && !livret.data} error={livret.error} onRetry={livret.reload}><LivretList items={livret.data ?? []} /></Async>
      <SectionTitle title="Historique des séances" />
      <Async loading={sessions.loading && !sessions.data} error={sessions.error} onRetry={sessions.reload} isEmpty={!sessions.data?.length}
        empty={{ icon: 'car-outline', title: 'Aucune séance', message: "Cet élève n'a pas encore de séance." }}>
        <View style={{ gap: 10 }}>{(sessions.data ?? []).map((r) => <ReservationCard key={r.id} r={r} role={role} onPress={() => nav.navigate('ReservationDetail', { id: r.id })} />)}</View>
      </Async>
    </Screen>
  );
}
