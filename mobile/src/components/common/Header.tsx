import React from 'react';
import { View } from 'react-native';
import { colors } from '../../constants/colors';
import { T } from './Text';

export function Header({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <View style={{ flex: 1 }}>
        <T v="h1">{title}</T>
        {subtitle && <T color={colors.textSecondary}>{subtitle}</T>}
      </View>
      {right}
    </View>
  );
}
