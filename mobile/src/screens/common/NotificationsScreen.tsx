import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Async, CustomButton, Header, NotificationCard, Screen } from '../../components';
import { useApi } from '../../hooks/useApi';
import { notificationsService } from '../../services/notificationsService';
import { getErrorMessage } from '../../services/api';
import { info } from '../../utils/ui';

export default function NotificationsScreen() {
  const nav = useNavigation();
  const { data, loading, error, reload } = useApi(() => notificationsService.list());
  const unread = (data ?? []).filter((n) => !n.lue).length;
  const act = async (fn: () => Promise<unknown>) => { try { await fn(); reload(); } catch (e) { info('Erreur', getErrorMessage(e)); } };
  return (
    <Screen top={nav.getState()?.type === 'tab'} onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Notifications" subtitle={unread ? `${unread} non lue(s)` : 'Tout est à jour'} />
      {unread > 0 && <CustomButton title="Tout marquer comme lu" variant="secondary" small icon="checkmark-done" onPress={() => act(() => notificationsService.readAll())} />}
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!data?.length}
        empty={{ icon: 'notifications-off-outline', title: 'Aucune notification', message: 'Vous serez informé ici des réservations et évaluations.' }}>
        <View style={{ gap: 10 }}>
          {(data ?? []).map((n) => <NotificationCard key={n.id} n={n} onPress={() => !n.lue && act(() => notificationsService.read(n.id))} />)}
        </View>
      </Async>
    </Screen>
  );
}
