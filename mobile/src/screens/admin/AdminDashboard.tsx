import React from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, BarChart, Card, DashboardCard, Header, ProgressBar, Screen, SectionTitle, StatCard, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { dashboardService } from '../../services/miscService';
import { Point } from '../../types';
import { money, STATUS } from '../../utils/format';

type Data = { total_eleves: number; total_moniteurs: number; total_vehicules: number; reservations_jour: number; reservations_attente: number; encaisse: number; activite: Point[]; par_statut: Point[] };

export default function AdminDashboard() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, loading, error, reload } = useApi(() => dashboardService.get<Data>());
  const total = (data?.par_statut ?? []).reduce((s, p) => s + p.value, 0) || 1;
  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <Header title="Tableau de bord" subtitle="Vue d'ensemble de l'auto-école"
        right={<Pressable onPress={() => nav.navigate('Notifications')} hitSlop={10}><Ionicons name="notifications-outline" size={26} color={colors.night} /></Pressable>} />
      <Async loading={loading && !data} error={error} onRetry={reload}>
        {data && (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
              <StatCard icon="people" label="Élèves actifs" value={data.total_eleves} onPress={() => nav.navigate('Élèves')} />
              <StatCard icon="school" label="Moniteurs" value={data.total_moniteurs} color="#7C3AED" onPress={() => nav.navigate('Moniteurs')} />
              <StatCard icon="car-sport" label="Véhicules" value={data.total_vehicules} color={colors.success} onPress={() => nav.navigate('Véhicules')} />
              <StatCard icon="today" label="Réservations du jour" value={data.reservations_jour} color={colors.warning} onPress={() => nav.navigate('Réservations')} />
              <StatCard icon="hourglass" label="En attente" value={data.reservations_attente} color={colors.danger} onPress={() => nav.navigate('Réservations')} />
              <StatCard icon="cash" label="Encaissé" value={money(data.encaisse)} color={colors.success} onPress={() => nav.navigate('Paiements')} />
            </View>
            <SectionTitle title="Activité des 7 derniers jours" />
            <Card><BarChart data={data.activite} /></Card>
            <SectionTitle title="Répartition des réservations" />
            <Card style={{ gap: spacing.md }}>
              {data.par_statut.length === 0 ? <T color={colors.textSecondary}>Aucune réservation.</T> : data.par_statut.map((p) => (
                <View key={p.label} style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T>{STATUS[p.label]?.label ?? p.label}</T><T v="bodyStrong">{p.value}</T></View>
                  <ProgressBar value={(p.value / total) * 100} color={STATUS[p.label]?.color} />
                </View>))}
            </Card>
            <SectionTitle title="Accès rapide" />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <DashboardCard icon="cash" label="Paiements" onPress={() => nav.navigate('Paiements')} />
              <DashboardCard icon="settings" label="Paramètres" onPress={() => nav.navigate('Parametres')} />
              <DashboardCard icon="person-add" label="Nouvel élève" onPress={() => nav.navigate('UserForm', { kind: 'eleve' })} />
              <DashboardCard icon="add-circle" label="Véhicule" onPress={() => nav.navigate('VehiculeForm')} />
            </View>
          </>)}
      </Async>
    </Screen>
  );
}
