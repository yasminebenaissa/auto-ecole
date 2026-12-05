import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Card, Chips, CustomButton, CustomInput, ErrorMessage, Screen, Stars, T } from '../../components';
import { useApi } from '../../hooks/useApi';
import { elevesService } from '../../services/elevesService';
import { evaluationsService } from '../../services/evaluationsService';
import { reservationsService } from '../../services/reservationsService';
import { getErrorMessage } from '../../services/api';
import { fmtDateTime, LEVELS } from '../../utils/format';
import { info } from '../../utils/ui';

export default function EvaluationScreen() {
  const nav = useNavigation();
  const params = useRoute<any>().params ?? {}; // eslint-disable-line @typescript-eslint/no-explicit-any
  const [eleveId, setEleveId] = useState<number | null>(params.eleveId ?? null);
  const [resId, setResId] = useState<number | null>(params.reservationId ?? null);
  const [niveaux, setNiveaux] = useState<Record<number, number>>({});
  const [comments, setComments] = useState<Record<number, string>>({});
  const [note, setNote] = useState(0);
  const [commentaire, setCommentaire] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const eleves = useApi(() => elevesService.list());
  const comps = useApi(() => evaluationsService.competences());
  const sessions = useApi(() => (eleveId ? reservationsService.list({ eleve_id: eleveId, order: 'desc' }) : Promise.resolve([])), [eleveId]);
  useEffect(() => { if (resId && !eleveId) reservationsService.get(resId).then((r) => setEleveId(r.eleve_id)).catch(() => undefined); }, [resId, eleveId]);
  const eligible = (sessions.data ?? []).filter((r) => !r.evalue && r.statut !== 'ANNULEE');

  const submit = async () => {
    const competences = Object.entries(niveaux).filter(([, n]) => n > 0).map(([id, niveau]) => ({ competence_id: Number(id), niveau, commentaire: comments[Number(id)]?.trim() || undefined }));
    if (!eleveId) return setErr('Sélectionnez un élève.');
    if (!resId) return setErr('Sélectionnez la séance à évaluer.');
    if (!competences.length) return setErr('Évaluez au moins une compétence.');
    if (!note) return setErr('Donnez une note globale (1 à 5 étoiles).');
    setBusy(true); setErr(null);
    try { await evaluationsService.create({ reservation_id: resId, note_globale: note, commentaire: commentaire.trim() || undefined, competences }); info('Évaluation enregistrée'); nav.goBack(); }
    catch (e) { setErr(getErrorMessage(e)); } finally { setBusy(false); }
  };
  return (
    <Screen top={false}>
      <T v="h3">1. Élève</T>
      <Async loading={eleves.loading && !eleves.data} error={eleves.error} onRetry={eleves.reload} isEmpty={!eleves.data?.length} empty={{ icon: 'people-outline', title: 'Aucun élève' }}>
        <Chips options={(eleves.data ?? []).map((e) => ({ value: e.id, label: `${e.prenom} ${e.nom}` }))} value={eleveId} onChange={(v) => { setEleveId(v); setResId(null); }} />
      </Async>
      <T v="h3">2. Séance</T>
      {!eleveId ? <T color={colors.textSecondary}>Choisissez d'abord un élève.</T> : (
        <Async loading={sessions.loading && !sessions.data} error={sessions.error} onRetry={sessions.reload} isEmpty={!eligible.length}
          empty={{ icon: 'car-outline', title: 'Aucune séance à évaluer', message: 'Toutes les séances de cet élève sont déjà évaluées.' }}>
          <Chips options={eligible.map((r) => ({ value: r.id, label: fmtDateTime(r.date_debut) }))} value={resId} onChange={setResId} />
        </Async>)}
      <T v="h3">3. Compétences</T>
      <Async loading={comps.loading && !comps.data} error={comps.error} onRetry={comps.reload}>
        {(comps.data ?? []).map((c) => (
          <Card key={c.id} style={{ gap: spacing.sm }}>
            <T v="bodyStrong">{c.nom}</T>
            <Chips options={[1, 2, 3, 4].map((n) => ({ value: n, label: LEVELS[n] }))} value={niveaux[c.id] ?? null} onChange={(n) => setNiveaux({ ...niveaux, [c.id]: n })} />
            <CustomInput placeholder="Commentaire (facultatif)" value={comments[c.id] ?? ''} onChangeText={(t) => setComments({ ...comments, [c.id]: t })} />
          </Card>))}
      </Async>
      <T v="h3">4. Note globale</T>
      <View><Stars value={note} onChange={setNote} /></View>
      <CustomInput label="Commentaire général" multiline placeholder="Points forts, axes d'amélioration…" value={commentaire} onChangeText={setCommentaire} />
      {err && <ErrorMessage message={err} />}
      <CustomButton title="Enregistrer l'évaluation" icon="save-outline" loading={busy} onPress={submit} />
    </Screen>
  );
}
