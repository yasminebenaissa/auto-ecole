import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Card, CustomButton, Header, IconName, Screen, SectionTitle, T, UserAvatar, VehicleCard } from '../../components';
import { useApi } from '../../hooks/useApi';
import { moniteursService } from '../../services/moniteursService';
import { useAppDispatch, useAppSelector } from '../../store';
import { logout } from '../../store/slices/authSlice';
import { fmtMonth } from '../../utils/format';
import { confirmAction } from '../../utils/ui';

const ROLE_LABEL = { ELEVE: 'Élève', MONITEUR: 'Moniteur', ADMIN: 'Administrateur' };
const Row = ({ icon, label, value }: { icon: IconName; label: string; value?: string | null }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 6 }}>
    <Ionicons name={icon} size={20} color={colors.primary} />
    <View style={{ flex: 1 }}><T v="caption" color={colors.textSecondary}>{label}</T><T v="bodyStrong">{value || '—'}</T></View>
  </View>
);

export default function ProfileScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user)!;
  const mon = useApi(() => (user.role === 'MONITEUR' ? moniteursService.me() : Promise.resolve(null)), [user.role]);
  const name = `${user.prenom} ${user.nom}`;
  const out = async () => { if (await confirmAction('Déconnexion', 'Voulez-vous vraiment vous déconnecter ?', 'Se déconnecter')) dispatch(logout()); };
  return (
    <Screen onRefresh={mon.reload} refreshing={false}>
      <Header title="Mon profil" />
      <Card style={{ alignItems: 'center', gap: spacing.sm }}>
        <UserAvatar name={name} uri={user.photo_url} size={88} />
        <T v="h2">{name}</T>
        <T color={colors.primary} v="bodyStrong">{ROLE_LABEL[user.role]}</T>
      </Card>
      <Card>
        <Row icon="mail-outline" label="Email" value={user.email} />
        <Row icon="call-outline" label="Téléphone" value={user.telephone} />
        <Row icon="calendar-outline" label="Inscrit depuis" value={user.created_at ? fmtMonth(user.created_at) : null} />
      </Card>
      <CustomButton title="Modifier le profil" icon="create-outline" onPress={() => nav.navigate('EditProfile')} />

      {user.role === 'ELEVE' && <CustomButton title="Mon historique de séances" icon="time-outline" variant="secondary" onPress={() => nav.navigate('Historique')} />}
      {user.role === 'MONITEUR' && mon.data && (
        <>
          <SectionTitle title="Informations professionnelles" />
          <Card>
            <Row icon="card-outline" label="N° de permis" value={mon.data.numero_permis} />
            <Row icon="ribbon-outline" label="Spécialité" value={mon.data.specialite} />
            <Row icon="people-outline" label="Élèves affectés" value={String(mon.data.nb_eleves ?? 0)} />
            <Row icon="checkmark-done-outline" label="Séances réalisées (historique)" value={String(mon.data.nb_seances ?? 0)} />
          </Card>
          <CustomButton title="Mes disponibilités" icon="time-outline" variant="secondary" onPress={() => nav.navigate('Disponibilites')} />
          <SectionTitle title="Véhicules associés" />
          {mon.data.vehicules?.length ? mon.data.vehicules.map((v) => <VehicleCard key={v.id} v={v} />) : <T color={colors.textSecondary}>Aucun véhicule utilisé pour l'instant.</T>}
        </>)}
      {user.role === 'ADMIN' && (
        <>
          <CustomButton title="Gestion financière" icon="cash-outline" variant="secondary" onPress={() => nav.navigate('Paiements')} />
          <CustomButton title="Paramètres" icon="settings-outline" variant="secondary" onPress={() => nav.navigate('Parametres')} />
        </>)}
      <CustomButton title="Se déconnecter" variant="danger" icon="log-out-outline" onPress={out} />
    </Screen>
  );
}
