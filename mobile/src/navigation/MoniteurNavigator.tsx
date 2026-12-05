import React from 'react';
import { Stack, makeTabs, screensFrom, shared, stackOptions } from './tabs';
import MoniteurDashboard from '../screens/moniteur/MoniteurDashboard';
import PlanningScreen from '../screens/moniteur/PlanningScreen';
import ElevesScreen from '../screens/moniteur/ElevesScreen';
import IncidentsScreen from '../screens/moniteur/IncidentsScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import EvaluationScreen from '../screens/moniteur/EvaluationScreen';
import NouvelIncidentScreen from '../screens/moniteur/NouvelIncidentScreen';

const Tabs = makeTabs([
  { name: 'Accueil', icon: 'home-outline', focused: 'home', component: MoniteurDashboard },
  { name: 'Planning', icon: 'calendar-outline', focused: 'calendar', component: PlanningScreen },
  { name: 'Élèves', icon: 'people-outline', focused: 'people', component: ElevesScreen },
  { name: 'Incidents', icon: 'warning-outline', focused: 'warning', component: IncidentsScreen },
  { name: 'Profil', icon: 'person-outline', focused: 'person', component: ProfileScreen },
]);

export default function MoniteurNavigator() {
  return (
    <Stack.Navigator screenOptions={stackOptions}>
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      {screensFrom({
        ...shared,
        Evaluation: { component: EvaluationScreen, title: "Évaluer un élève" },
        NouvelIncident: { component: NouvelIncidentScreen, title: 'Signaler un incident' },
      })}
    </Stack.Navigator>
  );
}
