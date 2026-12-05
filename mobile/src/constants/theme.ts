import { ViewStyle } from 'react-native';
import { colors } from './colors';
import { typography } from './typography';
import { spacing, radius } from './spacing';

const shadow = (elevation: number, opacity: number): ViewStyle => ({
  shadowColor: colors.night,
  shadowOffset: { width: 0, height: elevation / 2 },
  shadowOpacity: opacity,
  shadowRadius: elevation,
  elevation,
});

export const theme = {
  colors,
  typography,
  spacing,
  radius,
  shadows: { card: shadow(6, 0.06), raised: shadow(12, 0.12) },
} as const;
