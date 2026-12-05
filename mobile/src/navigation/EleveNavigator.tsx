import React from 'react';
import { Stack, makeTabs, screensFrom, shared, stackOptions } from './tabs';
import EleveDashboard from '../screens/eleve/EleveDashboard';
import ReservationsScreen from '../screens/eleve/ReservationsScreen';
import LivretScreen from '../screens/eleve/LivretScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import NouvelleReservationScreen from '../screens/eleve/NouvelleReservationScreen';
import HistoriqueScreen from '../screens/eleve/HistoriqueScreen';

const Tabs = makeTabs([
  { name: 'Accueil', icon: 'home-outline', focused: 'home', component: EleveDashboard },
  { name: 'Réservations', icon: 'calendar-outline', focused: 'calendar', component: ReservationsScreen },
  { name: 'Livret', icon: 'book-outline', focused: 'book', component: LivretScreen },
  { name: 'Notifications', icon: 'notifications-outline', focused: 'notifications', component: NotificationsScreen },
  { name: 'Profil', icon: 'person-outline', focused: 'person', component: ProfileScreen },
]);

export default function EleveNavigator() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      {screensFrom({
        NouvelleReservation: { component: NouvelleReservationScreen, title: 'Nouvelle réservation' },
        Historique: { component: HistoriqueScreen, title: 'Historique des séances' },
        ReservationDetail: shared.ReservationDetail, EditProfile: shared.EditProfile,
      })}
    </Stack.Navigator>
  );
}
