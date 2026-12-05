import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Card, Chips, CustomButton, CustomModal, ErrorMessage, Screen, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { disponibilitesService } from '../../services/miscService';
import { getErrorMessage } from '../../services/api';
import { Dispo } from '../../types';
import { DAYS } from '../../utils/format';
import { info } from '../../utils/ui';

const HOURS = Array.from({ length: 15 }, (_, i) => `${String(i + 6).padStart(2, '0')}:00`);

export default function DisponibilitesScreen() {
  const nav = useNavigation();
  const moniteurId: number | undefined = useRoute<any>().params?.moniteurId; // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, loading, error, reload } = useApi(() => disponibilitesService.get(moniteurId), [moniteurId]);
  const [items, setItems] = useState<Dispo[]>([]);
  const [open, setOpen] = useState(false);
  const [jour, setJour] = useState<number | null>(null);
  const [debut, setDebut] = useState<string | null>(null);
  const [fin, setFin] = useState<string | null>(null);
  const [formErr, setFormErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);
  useEffect(() => { if (data) setItems(data); }, [data]);

  const add = () => {
    if (!jour || !debut || !fin) return setFormErr('Choisissez le jour, le début et la fin.');
    if (fin <= debut) return setFormErr("L'heure de fin doit être après le début.");
    if (items.some((i) => i.jour_semaine === jour && debut < i.heure_fin && fin > i.heure_debut)) return setFormErr('Cette plage chevauche une plage existante.');
    setItems([...items, { jour_semaine: jour, heure_debut: debut, heure_fin: fin }].sort((a, b) => a.jour_semaine - b.jour_semaine || a.heure_debut.localeCompare(b.heure_debut)));
    setOpen(false); setFormErr(null);
  };
  const save = async () => {
    setSaving(true); setSaveErr(null);
    try { await disponibilitesService.save(items, moniteurId); info('Disponibilités enregistrées'); nav.goBack(); } catch (e) { setSaveErr(getErrorMessage(e)); } finally { setSaving(false); }
  };
  return (
    <Screen top={false}>
      <Async loading={loading && !data} error={error} onRetry={reload}>
        {DAYS.map((label, idx) => {
          const day = items.filter((i) => i.jour_semaine === idx + 1);
          return (
            <Card key={label} style={{ gap: spacing.sm }}>
              <T v="bodyStrong">{label}</T>
              {day.length === 0 ? <T color={colors.textSecondary}>Indisponible</T> : day.map((p) => (
                <View key={p.heure_debut} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <T>{p.heure_debut} – {p.heure_fin}</T>
                  <Pressable hitSlop={10} onPress={() => setItems(items.filter((i) => i !== p))} accessibilityLabel="Supprimer la plage"><Ionicons name="trash-outline" size={20} color={colors.danger} /></Pressable>
                </View>))}
            </Card>);
        })}
        <CustomButton title="Ajouter une plage" icon="add" variant="secondary" onPress={() => { setJour(null); setDebut(null); setFin(null); setFormErr(null); setOpen(true); }} />
        {saveErr && <ErrorMessage message={saveErr} />}
        <CustomButton title="Enregistrer les disponibilités" loading={saving} onPress={save} />
      </Async>
      <CustomModal visible={open} onClose={() => setOpen(false)} title="Nouvelle plage">
        <T v="bodyStrong">Jour</T><Chips options={DAYS.map((d, i) => ({ value: i + 1, label: d.slice(0, 3) }))} value={jour} onChange={setJour} />
        <T v="bodyStrong">Début</T><Chips options={HOURS.map((h) => ({ value: h, label: h }))} value={debut} onChange={setDebut} />
        <T v="bodyStrong">Fin</T><Chips options={HOURS.map((h) => ({ value: h, label: h }))} value={fin} onChange={setFin} />
        {formErr && <ErrorMessage message={formErr} />}
        <CustomButton title="Ajouter" onPress={add} />
      </CustomModal>
    </Screen>
  );
}
