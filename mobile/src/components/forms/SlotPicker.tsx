import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useApi } from '../../hooks/useApi';
import { reservationsService } from '../../services/reservationsService';
import { spacing } from '../../constants/spacing';
import { colors } from '../../constants/colors';
import { fmtTime, todayISO, fmtLongDay } from '../../utils/format';
import { CustomCalendar } from '../common/CustomCalendar';
import { Chips } from '../common/ui';
import { Async } from '../common/states';
import { T } from '../common/Text';

// Calendrier + créneaux libres d'un moniteur. Remonte l'horaire choisi (ISO) ou null.
export function SlotPicker({ moniteurId, value, onChange }: { moniteurId: number | null; value: string | null; onChange: (iso: string | null) => void }) {
  const [date, setDate] = useState(todayISO());
  const slots = useApi(() => (moniteurId ? reservationsService.slots(moniteurId, date) : Promise.resolve([] as string[])), [moniteurId, date]);
  useEffect(() => { onChange(null); }, [moniteurId, date]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={{ gap: spacing.md }}>
      <CustomCalendar value={date} onChange={setDate} minDate={todayISO()} />
      <T v="bodyStrong">Horaires disponibles — {fmtLongDay(date)}</T>
      {!moniteurId ? <T color={colors.textSecondary}>Choisissez d'abord un moniteur.</T> : (
        <Async loading={slots.loading} error={slots.error} onRetry={slots.reload} isEmpty={!slots.data?.length}
          empty={{ icon: 'time-outline', title: 'Aucun créneau libre', message: 'Essayez un autre jour ou un autre moniteur.' }}>
          <Chips options={(slots.data ?? []).map((s) => ({ value: s, label: fmtTime(s) }))} value={value} onChange={onChange} />
        </Async>)}
    </View>
  );
}
