import React from 'react';
import { Image, View } from 'react-native';
import { colors } from '../../constants/colors';
import { initials } from '../../utils/format';
import { T } from './Text';

export function UserAvatar({ name, uri, size = 44 }: { name: string; uri?: string | null; size?: number }) {
  if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.border }} />;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
      <T color={colors.primary} style={{ fontSize: size * 0.38, fontWeight: '700' }}>{initials(name)}</T>
    </View>
  );
}
