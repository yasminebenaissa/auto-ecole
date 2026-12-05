import React from 'react';
import { RefreshControl, ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';

type Props = { children: React.ReactNode; scroll?: boolean; top?: boolean; onRefresh?: () => void; refreshing?: boolean; contentStyle?: StyleProp<ViewStyle> };

export function Screen({ children, scroll = true, top = true, onRefresh, refreshing = false, contentStyle }: Props) {
  const pad: ViewStyle = { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg };
  return (
    <SafeAreaView edges={top ? ['top'] : []} style={{ flex: 1, backgroundColor: colors.background }}>
      {scroll ? (
        <ScrollView contentContainerStyle={[pad, contentStyle]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} /> : undefined}>
          {children}
        </ScrollView>
      ) : <View style={[{ flex: 1 }, pad, contentStyle]}>{children}</View>}
    </SafeAreaView>
  );
}
