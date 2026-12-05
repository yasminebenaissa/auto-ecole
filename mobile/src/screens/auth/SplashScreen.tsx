import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { T } from '../../components';

export default function SplashScreen() {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.7)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
    ]).start();
  }, [fade, scale]);
  return (
    <View style={{ flex: 1, backgroundColor: colors.night, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <Animated.View style={{ opacity: fade, transform: [{ scale }], alignItems: 'center', gap: 14 }}>
        <View style={{ width: 96, height: 96, borderRadius: 30, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="car-sport" size={52} color={colors.white} />
        </View>
        <T v="h1" color={colors.white}>AutoEcole Pro</T>
        <T color="#94A3B8">Votre auto-école, dans votre poche</T>
      </Animated.View>
      <ActivityIndicator color={colors.white} style={{ marginTop: 24 }} />
      <T v="caption" color="#94A3B8">Vérification de la session…</T>
    </View>
  );
}
