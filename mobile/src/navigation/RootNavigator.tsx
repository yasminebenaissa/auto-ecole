import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { setUnauthorizedHandler } from '../services/api';
import { useAppDispatch, useAppSelector } from '../store';
import { bootstrap, logout } from '../store/slices/authSlice';
import SplashScreen from '../screens/auth/SplashScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import AuthNavigator from './AuthNavigator';
import EleveNavigator from './EleveNavigator';
import MoniteurNavigator from './MoniteurNavigator';
import AdminNavigator from './AdminNavigator';

// Chaque rôle n'a accès qu'à son propre navigateur : les écrans des autres rôles n'existent pas pour lui.
export default function RootNavigator() {
  const dispatch = useAppDispatch();
  const { user, bootstrapped, onboardingSeen } = useAppSelector((s) => s.auth);
  const [minDelay, setMinDelay] = useState(false);
  useEffect(() => {
    dispatch(bootstrap());
    setUnauthorizedHandler(() => dispatch(logout()));
    const t = setTimeout(() => setMinDelay(true), 1500);
    return () => clearTimeout(t);
  }, [dispatch]);

  if (!bootstrapped || !minDelay) return <SplashScreen />;
  if (!user && !onboardingSeen) return <OnboardingScreen />;
  return (
    <NavigationContainer key={user ? `${user.role}-${user.id}` : 'guest'}>
      {!user ? <AuthNavigator /> : user.role === 'ADMIN' ? <AdminNavigator /> : user.role === 'MONITEUR' ? <MoniteurNavigator /> : <EleveNavigator />}
    </NavigationContainer>
  );
}
