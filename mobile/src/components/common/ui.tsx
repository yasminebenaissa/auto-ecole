import React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { T } from './Text';

export function Chips<V extends string | number>({ options, value, onChange }: { options: { value: V; label: string }[]; value: V | null; onChange: (v: V) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={String(o.value)} onPress={() => onChange(o.value)} accessibilityRole="button" accessibilityState={{ selected: on }}
            style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, borderWidth: 1.5,
              backgroundColor: on ? colors.primary : colors.white, borderColor: on ? colors.primary : colors.border }}>
            <T v="bodyStrong" color={on ? colors.white : colors.night}>{o.label}</T>
          </Pressable>);
      })}
    </View>
  );
}

export function SegmentedTabs<K extends string>({ tabs, value, onChange }: { tabs: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
      {tabs.map((t) => (
        <Pressable key={t.key} onPress={() => onChange(t.key)} style={{ paddingHorizontal: spacing.lg, paddingVertical: 10, borderRadius: radius.pill,
          backgroundColor: value === t.key ? colors.night : colors.white, borderWidth: 1, borderColor: value === t.key ? colors.night : colors.border }}>
          <T v="bodyStrong" color={value === t.key ? colors.white : colors.textSecondary}>{t.label}</T>
        </Pressable>))}
    </ScrollView>
  );
}

export function SearchBar({ value, onChangeText, placeholder = 'Rechercher…' }: { value: string; onChangeText: (t: string) => void; placeholder?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.md, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border }}>
      <Ionicons name="search" size={18} color={colors.textSecondary} />
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#94A3B8" autoCapitalize="none"
        style={{ flex: 1, paddingVertical: 12, paddingHorizontal: spacing.sm, color: colors.night }} />
      {!!value && <Pressable onPress={() => onChangeText('')} hitSlop={10}><Ionicons name="close-circle" size={18} color={colors.textSecondary} /></Pressable>}
    </View>
  );
}

export const ProgressBar = ({ value, color = colors.primary, height = 8 }: { value: number; color?: string; height?: number }) => (
  <View style={{ height, borderRadius: height, backgroundColor: colors.primaryLight, overflow: 'hidden' }}>
    <View style={{ width: `${Math.max(0, Math.min(100, value))}%`, height, borderRadius: height, backgroundColor: color }} />
  </View>
);

export const Badge = ({ label, color }: { label: string; color: string }) => (
  <View style={{ backgroundColor: color + '1F', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignSelf: 'flex-start' }}>
    <T v="caption" color={color} style={{ fontWeight: '700' }}>{label}</T>
  </View>
);

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <T v="h3">{title}</T>
      {action && <Pressable onPress={onAction} hitSlop={8}><T v="bodyStrong" color={colors.primary}>{action}</T></Pressable>}
    </View>
  );
}

export function BarChart({ data, color = colors.primary, height = 110 }: { data: { label: string; value: number }[]; color?: string; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: height + 36 }}>
      {data.map((d, i) => (
        <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
          <T v="caption" color={colors.textSecondary}>{d.value}</T>
          <View style={{ width: '70%', height: Math.max(4, (d.value / max) * height), backgroundColor: color, borderRadius: 6 }} />
          <T v="caption" color={colors.textSecondary} style={{ fontSize: 10 }} numberOfLines={1}>{d.label}</T>
        </View>))}
    </View>
  );
}

export function Stars({ value, onChange, size = 28 }: { value: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} disabled={!onChange} onPress={() => onChange?.(n)} hitSlop={4}>
          <Ionicons name={n <= value ? 'star' : 'star-outline'} size={size} color={colors.warning} />
        </Pressable>))}
    </View>
  );
}
