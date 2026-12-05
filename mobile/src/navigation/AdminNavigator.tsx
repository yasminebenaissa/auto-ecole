import React from 'react';
import { Stack, makeTabs, screensFrom, shared, stackOptions } from './tabs';
import AdminDashboard from '../screens/admin/AdminDashboard';
import AdminEleves from '../screens/admin/AdminEleves';
import AdminMoniteurs from '../screens/admin/AdminMoniteurs';
import AdminReservations from '../screens/admin/AdminReservations';
import VehiculesScreen from '../screens/admin/VehiculesScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import UserFormScreen from '../screens/admin/UserFormScreen';
import MoniteurDetailScreen from '../screens/admin/MoniteurDetailScreen';
import VehiculeFormScreen from '../screens/admin/VehiculeFormScreen';
import VehiculeDetailScreen from '../screens/admin/VehiculeDetailScreen';
import PaiementsScreen from '../screens/admin/PaiementsScreen';
import PaiementFormScreen from '../screens/admin/PaiementFormScreen';
import ParametresScreen from '../screens/admin/ParametresScreen';

const Tabs = makeTabs([
  { name: 'Dashboard', icon: 'grid-outline', focused: 'grid', component: AdminDashboard },
  { name: 'Élèves', icon: 'people-outline', focused: 'people', component: AdminEleves },
  { name: 'Moniteurs', icon: 'school-outline', focused: 'school', component: AdminMoniteurs },
  { name: 'Réservations', icon: 'calendar-outline', focused: 'calendar', component: AdminReservations },
  { name: 'Véhicules', icon: 'car-sport-outline', focused: 'car-sport', component: VehiculesScreen },
  { name: 'Profil', icon: 'person-outline', focused: 'person', component: ProfileScreen },
]);

export default function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      {screensFrom({
        ...shared,
        UserForm: { component: UserFormScreen, title: 'Compte utilisateur' },
        MoniteurDetail: { component: MoniteurDetailScreen, title: 'Moniteur' },
        VehiculeForm: { component: VehiculeFormScreen, title: 'Véhicule' },
        VehiculeDetail: { component: VehiculeDetailScreen, title: 'Détail du véhicule' },
        Paiements: { component: PaiementsScreen, title: 'Gestion financière' },
        PaiementForm: { component: PaiementFormScreen, title: 'Nouveau paiement' },
        Parametres: { component: ParametresScreen, title: 'Paramètres' },
      })}
    </Stack.Navigator>
  );
}
