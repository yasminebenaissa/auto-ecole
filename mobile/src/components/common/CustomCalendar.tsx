import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { toISODate, pad } from '../../utils/format';
import { T } from './Text';

type Props = { value?: string; onChange: (isoDate: string) => void; minDate?: string; marked?: string[] };
const WEEK = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export function CustomCalendar({ value, onChange, minDate, marked = [] }: Props) {
  const start = value ? new Date(value + 'T12:00:00') : new Date();
  const [cursor, setCursor] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const first = (new Date(cursor.y, cursor.m, 1).getDay() + 6) % 7;
  const count = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const move = (d: number) => setCursor((c) => { const n = new Date(c.y, c.m + d, 1); return { y: n.getFullYear(), m: n.getMonth() }; });
  const label = new Date(cursor.y, cursor.m, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const today = toISODate(new Date());
  return (
    <View style={{ backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => move(-1)} hitSlop={12} accessibilityLabel="Mois précédent"><Ionicons name="chevron-back" size={22} color={colors.primary} /></Pressable>
        <T v="bodyStrong" style={{ textTransform: 'capitalize' }}>{label}</T>
        <Pressable onPress={() => move(1)} hitSlop={12} accessibilityLabel="Mois suivant"><Ionicons name="chevron-forward" size={22} color={colors.primary} /></Pressable>
      </View>
      <View style={{ flexDirection: 'row' }}>{WEEK.map((d, i) => <T key={i} v="caption" color={colors.textSecondary} center style={{ flex: 1 }}>{d}</T>)}</View>
      {Array.from({ length: cells.length / 7 }, (_, w) => (
        <View key={w} style={{ flexDirection: 'row' }}>
          {cells.slice(w * 7, w * 7 + 7).map((day, i) => {
            if (!day) return <View key={i} style={{ flex: 1, height: 40 }} />;
            const iso = `${cursor.y}-${pad(cursor.m + 1)}-${pad(day)}`;
            const disabled = !!minDate && iso < minDate;
            const selected = iso === value;
            return (
              <Pressable key={i} disabled={disabled} onPress={() => onChange(iso)} style={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? colors.primary : 'transparent',
                  borderWidth: iso === today && !selected ? 1.5 : 0, borderColor: colors.primary }}>
                  <T color={selected ? colors.white : disabled ? '#CBD5E1' : colors.night} style={{ fontWeight: selected ? '700' : '400' }}>{day}</T>
                </View>
                {marked.includes(iso) && <View style={{ position: 'absolute', bottom: 2, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.warning }} />}
              </Pressable>);
          })}
        </View>))}
    </View>
  );
}
