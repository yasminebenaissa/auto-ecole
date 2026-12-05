import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';

type Item = { name: string; icon: keyof typeof Ionicons.glyphMap; focused: keyof typeof Ionicons.glyphMap; component: React.ComponentType<any> }; // eslint-disable-line @typescript-eslint/no-explicit-any

export function makeTabs(items: Item[]) {
  const Tab = createBottomTabNavigator();
  return function Tabs() {
    return (
      <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' }, tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border } }}>
        {items.map((i) => (
          <Tab.Screen key={i.name} name={i.name} component={i.component}
            options={{ tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? i.focused : i.icon} size={size} color={color} /> }} />))}
      </Tab.Navigator>
    );
  };
}

export const Stack = createNativeStackNavigator();
export const stackOptions = {
  headerStyle: { backgroundColor: colors.white }, headerTintColor: colors.night, headerShadowVisible: false,
  headerTitleStyle: { fontWeight: '700' as const }, headerBackTitle: 'Retour', contentStyle: { backgroundColor: colors.background },
};
// Écrans communs aux trois rôles, déclarés avec leur titre
import NotificationsScreen from '../screens/common/NotificationsScreen';
import EditProfileScreen from '../screens/common/EditProfileScreen';
import ReservationDetailScreen from '../screens/common/ReservationDetailScreen';
import EleveDetailScreen from '../screens/common/EleveDetailScreen';
import DisponibilitesScreen from '../screens/common/DisponibilitesScreen';
export const shared = {
  Notifications: { component: NotificationsScreen, title: 'Notifications' },
  EditProfile: { component: EditProfileScreen, title: 'Modifier le profil' },
  ReservationDetail: { component: ReservationDetailScreen, title: 'Détail de la séance' },
  EleveDetail: { component: EleveDetailScreen, title: "Profil de l'élève" },
  Disponibilites: { component: DisponibilitesScreen, title: 'Disponibilités' },
};
export const screensFrom = (defs: Record<string, { component: React.ComponentType<any>; title: string }>) => // eslint-disable-line @typescript-eslint/no-explicit-any
  Object.entries(defs).map(([name, d]) => <Stack.Screen key={name} name={name} component={d.component} options={{ title: d.title }} />);
