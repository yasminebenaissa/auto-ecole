import React from 'react';
import { View } from 'react-native';
import { colors } from '../../constants/colors';
import { Async, Card, Screen, Stars, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { reservationsService } from '../../services/reservationsService';
import { fmtDate, fmtTime, minutes } from '../../utils/format';

export default function HistoriqueScreen() {
  const { data, loading, error, reload } = useApi(() => reservationsService.list({ statut: 'TERMINEE', order: 'desc' }));
  return (
    <Screen top={false} onRefresh={reload} refreshing={loading && !!data}>
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!data?.length}
        empty={{ icon: 'time-outline', title: 'Aucune séance terminée', message: 'Vos séances effectuées apparaîtront ici.' }}>
        <View style={{ gap: 10 }}>
          {(data ?? []).map((r) => (
            <Card key={r.id} style={{ gap: 6 }}>
              <T v="bodyStrong">{fmtDate(r.date_debut)} · {fmtTime(r.date_debut)}</T>
              <T color={colors.textSecondary}>Moniteur : {r.moniteur_nom} · Durée : {minutes(r.date_debut, r.date_fin)} min</T>
              {r.note_globale ? <Stars value={r.note_globale} size={18} /> : <T v="caption" color={colors.textSecondary}>Pas encore évaluée</T>}
              {r.eval_commentaire && <T color={colors.textSecondary}>« {r.eval_commentaire} »</T>}
            </Card>))}
        </View>
      </Async>
    </Screen>
  );
}
