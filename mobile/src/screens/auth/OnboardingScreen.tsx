import React, { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { CustomButton, IconName, T } from '../../components';
import { useAppDispatch } from '../../store';
import { finishOnboarding } from '../../store/slices/authSlice';

const PAGES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'car-sport', title: 'Bienvenue dans AutoEcole Pro', text: 'Apprenez à conduire facilement, avec un suivi clair de bout en bout.' },
  { icon: 'calendar', title: 'Réservez vos séances facilement', text: 'Choisissez votre moniteur, votre jour et votre horaire en quelques secondes.' },
  { icon: 'trending-up', title: 'Suivez votre progression', text: 'Consultez votre livret numérique et les évaluations de votre moniteur en temps réel.' },
];

export default function OnboardingScreen() {
  const dispatch = useAppDispatch();
  const [i, setI] = useState(0);
  const last = i === PAGES.length - 1;
  const done = () => dispatch(finishOnboarding());
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.night }}>
      <View style={{ alignItems: 'flex-end', padding: spacing.lg }}>
        {!last ? <CustomButton title="Passer" variant="ghost" small onPress={done} /> : <View style={{ height: 40 }} />}
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.lg }}>
        <View style={{ width: 150, height: 150, borderRadius: 75, backgroundColor: colors.primary + '33', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={PAGES[i].icon} size={52} color={colors.white} />
          </View>
        </View>
        <T v="h1" color={colors.white} center>{PAGES[i].title}</T>
        <T color="#CBD5E1" center>{PAGES[i].text}</T>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.md }}>
          {PAGES.map((_, k) => <View key={k} style={{ width: k === i ? 26 : 8, height: 8, borderRadius: 4, backgroundColor: k === i ? colors.primary : '#334155' }} />)}
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.md, padding: spacing.xl }}>
        {i > 0 && <CustomButton title="Précédent" variant="secondary" onPress={() => setI(i - 1)} style={{ flex: 1 }} />}
        <CustomButton title={last ? 'Commencer' : 'Suivant'} onPress={() => (last ? done() : setI(i + 1))} style={{ flex: 1 }} />
      </View>
    </SafeAreaView>
  );
}
