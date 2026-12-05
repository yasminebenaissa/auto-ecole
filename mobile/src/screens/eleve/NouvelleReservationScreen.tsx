import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Async, Chips, CustomButton, CustomModal, ErrorMessage, Screen, SlotPicker, T } from '../../components';
import { colors } from '../../constants/colors';
import { useApi } from '../../hooks/useApi';
import { moniteursService } from '../../services/moniteursService';
import { elevesService } from '../../services/elevesService';
import { reservationsService } from '../../services/reservationsService';
import { getErrorMessage } from '../../services/api';
import { Reservation } from '../../types';
import { fmtDateTime } from '../../utils/format';

export default function NouvelleReservationScreen() {
  const nav = useNavigation();
  const monitors = useApi(() => moniteursService.list());
  const me = useApi(() => elevesService.me());
  const [mid, setMid] = useState<number | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<Reservation | null>(null);
  useEffect(() => { if (mid === null && me.data?.moniteur_id) setMid(me.data.moniteur_id); }, [me.data, mid]);

  const confirm = async () => {
    if (!mid || !slot) return;
    setBusy(true); setErr(null);
    try { setDone(await reservationsService.create({ moniteur_id: mid, date_debut: slot })); }
    catch (e) { setErr(getErrorMessage(e)); } finally { setBusy(false); }
  };
  return (
    <Screen top={false}>
      <T v="h3">1. Choisissez votre moniteur</T>
      <Async loading={monitors.loading && !monitors.data} error={monitors.error} onRetry={monitors.reload} isEmpty={!monitors.data?.length}
        empty={{ icon: 'people-outline', title: 'Aucun moniteur disponible' }}>
        <Chips options={(monitors.data ?? []).map((m) => ({ value: m.id, label: `${m.prenom} ${m.nom}` }))} value={mid} onChange={setMid} />
      </Async>
      <T v="h3">2. Choisissez la date et l'horaire</T>
      <SlotPicker moniteurId={mid} value={slot} onChange={setSlot} />
      <T v="caption" color={colors.textSecondary}>Un véhicule libre vous est affecté automatiquement. La séance dure 1 h.</T>
      {err && <ErrorMessage message={err} />}
      <CustomButton title="Confirmer la réservation" icon="checkmark-circle-outline" disabled={!mid || !slot} loading={busy} onPress={confirm} />
      <CustomModal visible={!!done} onClose={() => nav.goBack()} title="Réservation enregistrée ✅">
        {done && (
          <>
            <T>Votre séance du <T v="bodyStrong">{fmtDateTime(done.date_debut)}</T> avec <T v="bodyStrong">{done.moniteur_nom}</T> est en attente de confirmation.</T>
            <T color={colors.textSecondary}>Véhicule : {done.vehicule_nom ?? 'sera communiqué par votre moniteur'}</T>
            <CustomButton title="Terminer" onPress={() => nav.goBack()} />
          </>)}
      </CustomModal>
    </Screen>
  );
}
