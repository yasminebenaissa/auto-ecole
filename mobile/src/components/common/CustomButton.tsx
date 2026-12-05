import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { T } from './Text';

export type IconName = keyof typeof Ionicons.glyphMap;
type Props = {
  title: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean; disabled?: boolean; icon?: IconName; small?: boolean; style?: StyleProp<ViewStyle>;
};
const STYLES = {
  primary: { bg: colors.primary, fg: colors.white, border: colors.primary },
  secondary: { bg: colors.primaryLight, fg: colors.primary, border: colors.primaryLight },
  danger: { bg: colors.white, fg: colors.danger, border: colors.danger },
  ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
};

export function CustomButton({ title, onPress, variant = 'primary', loading, disabled, icon, small, style }: Props) {
  const s = STYLES[variant];
  const off = disabled || loading;
  return (
    <Pressable onPress={onPress} disabled={off} accessibilityRole="button"
      style={({ pressed }) => [{ backgroundColor: s.bg, borderColor: s.border, borderWidth: 1, borderRadius: radius.md, minHeight: small ? 40 : 52,
        paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm,
        opacity: off ? 0.5 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      {loading ? <ActivityIndicator color={s.fg} /> : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          {icon && <Ionicons name={icon} size={18} color={s.fg} />}
          <T v={small ? 'bodyStrong' : 'button'} color={s.fg}>{title}</T>
        </View>)}
    </Pressable>
  );
}
