import React from 'react';
import { Text, TextProps } from 'react-native';
import { colors } from '../../constants/colors';
import { typography } from '../../constants/typography';

type Props = TextProps & { v?: keyof typeof typography; color?: string; center?: boolean };
export function T({ v = 'body', color = colors.night, center, style, ...rest }: Props) {
  return <Text {...rest} style={[typography[v], { color }, center && { textAlign: 'center' }, style]} />;
}
