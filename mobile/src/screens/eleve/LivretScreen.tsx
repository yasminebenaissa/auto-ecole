import React from 'react';
import { colors } from '../../constants/colors';
import { Async, Card, Header, LivretList, ProgressBar, Screen, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { evaluationsService } from '../../services/evaluationsService';

export default function LivretScreen() {
  const { data, loading, error, reload } = useApi(() => evaluationsService.livretMe());
  const global = data?.length ? Math.round((data.reduce((s, c) => s + c.niveau, 0) * 100) / (data.length * 4)) : 0;
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Livret d'apprentissage" subtitle="Vos compétences de conduite" />
      <Async loading={loading && !data} error={error} onRetry={reload}>
        <Card style={{ gap: 8 }}>
          <T color={colors.textSecondary}>Progression globale</T><T v="h1">{global} %</T><ProgressBar value={global} height={10} />
        </Card>
        <LivretList items={data ?? []} />
      </Async>
    </Screen>
  );
}
