import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Badge, Card, Chips, CustomButton, CustomModal, ErrorMessage, Screen, SlotPicker, Stars, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { reservationsService } from '../../services/reservationsService';
import { moniteursService } from '../../services/moniteursService';
import { vehiculesService } from '../../services/vehiculesService';
import { getErrorMessage } from '../../services/api';
import { useAppSelector } from '../../store';
import { fmtDate, fmtTime, minutes, STATUS } from '../../utils/format';
import { confirmAction, info } from '../../utils/ui';

const Line = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 4 }}>
    <T color={colors.textSecondary}>{label}</T><T v="bodyStrong" style={{ flexShrink: 1, textAlign: 'right' }}>{value}</T>
  </View>
);

export default function ReservationDetailScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const { id } = useRoute<any>().params; // eslint-disable-line @typescript-eslint/no-explicit-any
  const role = useAppSelector((s) => s.auth.user)!.role;
  const { data: r, loading, error, reload, setData } = useApi(() => reservationsService.get(id), [id]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [edit, setEdit] = useState(false);
  const [mid, setMid] = useState<number | null>(null);
  const [vid, setVid] = useState<number | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const monitors = useApi(() => (role === 'ADMIN' ? moniteursService.list() : Promise.resolve([])), [role]);
  const vehicles = useApi(() => (role === 'ADMIN' ? vehiculesService.list() : Promise.resolve([])), [role]);

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true); setErr(null);
    try { const res = await fn(); setData(res as typeof r); info(ok); setEdit(false); } catch (e) { setErr(getErrorMessage(e)); } finally { setBusy(false); }
  };
  const cancel = async () => { if (await confirmAction('Annuler la séance', 'Cette action est définitive. Continuer ?', 'Annuler la séance')) run(() => reservationsService.cancel(id), 'Réservation annulée'); };
  const open = r && ['EN_ATTENTE', 'CONFIRMEE'].includes(r.statut);
  const openEdit = () => { setMid(r!.moniteur_id); setVid(r!.vehicule_id); setSlot(null); setEdit(true); };
  const save = () => run(() => reservationsService.update(id, { moniteur_id: mid, vehicule_id: vid, ...(slot ? { date_debut: slot } : {}) }), 'Réservation modifiée');

  return (
    <Screen top={false} onRefresh={reload} refreshing={false}>
      <Async loading={loading && !r} error={error} onRetry={reload}>
        {r && (
          <>
            <Card style={{ gap: spacing.sm }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <T v="h2">Séance de conduite</T><Badge label={STATUS[r.statut].label} color={STATUS[r.statut].color} />
              </View>
              <Line label="Date" value={fmtDate(r.date_debut)} />
              <Line label="Horaire" value={`${fmtTime(r.date_debut)} – ${fmtTime(r.date_fin)} (${minutes(r.date_debut, r.date_fin)} min)`} />
              <Line label="Moniteur" value={r.moniteur_nom} />
              <Line label="Élève" value={r.eleve_nom} />
              <Line label="Véhicule" value={r.vehicule_nom ? `${r.vehicule_nom} · ${r.immatriculation}` : 'Non affecté'} />
            </Card>
            {r.evalue && (
              <Card style={{ gap: spacing.sm }}>
                <T v="h3">Évaluation du moniteur</T><Stars value={r.note_globale ?? 0} size={22} />
                {r.eval_commentaire && <T color={colors.textSecondary}>« {r.eval_commentaire} »</T>}
              </Card>)}
            {err && <ErrorMessage message={err} />}
            {role === 'ELEVE' && open && <CustomButton title="Annuler la réservation" variant="danger" loading={busy} onPress={cancel} />}
            {role === 'MONITEUR' && r.statut === 'EN_ATTENTE' && <CustomButton title="Confirmer la séance" icon="checkmark" loading={busy} onPress={() => run(() => reservationsService.update(id, { statut: 'CONFIRMEE' }), 'Séance confirmée')} />}
            {role === 'MONITEUR' && !r.evalue && r.statut !== 'ANNULEE' && <CustomButton title="Évaluer l'élève" icon="star-outline" variant="secondary" onPress={() => nav.navigate('Evaluation', { reservationId: r.id, eleveId: r.eleve_id })} />}
            {role === 'ADMIN' && r.statut === 'EN_ATTENTE' && <CustomButton title="Confirmer" icon="checkmark" loading={busy} onPress={() => run(() => reservationsService.update(id, { statut: 'CONFIRMEE' }), 'Réservation confirmée')} />}
            {role === 'ADMIN' && open && <CustomButton title="Modifier horaire / moniteur / véhicule" icon="create-outline" variant="secondary" onPress={openEdit} />}
            {role !== 'ELEVE' && open && <CustomButton title="Annuler la séance" variant="danger" loading={busy} onPress={cancel} />}
          </>)}
      </Async>
      <CustomModal visible={edit} onClose={() => setEdit(false)} title="Modifier la réservation">
        <T v="bodyStrong">Moniteur</T>
        <Chips options={(monitors.data ?? []).filter((m) => m.actif).map((m) => ({ value: m.id, label: `${m.prenom} ${m.nom}` }))} value={mid} onChange={setMid} />
        <T v="bodyStrong">Véhicule</T>
        <Chips options={(vehicles.data ?? []).map((v) => ({ value: v.id, label: `${v.marque} ${v.modele}` }))} value={vid} onChange={setVid} />
        <T v="bodyStrong">Nouvel horaire (optionnel)</T>
        <SlotPicker moniteurId={mid} value={slot} onChange={setSlot} />
        {err && <ErrorMessage message={err} />}
        <CustomButton title="Enregistrer" loading={busy} onPress={save} />
      </CustomModal>
    </Screen>
  );
}
