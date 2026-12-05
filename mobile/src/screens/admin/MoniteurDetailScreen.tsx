import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Card, CustomButton, CustomModal, ErrorMessage, ReservationCard, Screen, SectionTitle, StatCard, StudentCard, T, UserAvatar } from '../../components';
import { useApi } from '../../hooks/useApi';
import { moniteursService } from '../../services/moniteursService';
import { elevesService } from '../../services/elevesService';
import { reservationsService } from '../../services/reservationsService';
import { disponibilitesService } from '../../services/miscService';
import { getErrorMessage } from '../../services/api';
import { DAYS, todayISO } from '../../utils/format';
import { confirmAction, info } from '../../utils/ui';

export default function MoniteurDetailScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const { id } = useRoute<any>().params; // eslint-disable-line @typescript-eslint/no-explicit-any
  const mon = useApi(() => moniteursService.get(id), [id]);
  const eleves = useApi(() => elevesService.list({ actif: 'true' }), [id]);
  const planning = useApi(() => reservationsService.list({ moniteur_id: id, from: todayISO() }), [id]);
  const dispos = useApi(() => disponibilitesService.get(id), [id]);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<number[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const m = mon.data;
  const mine = (eleves.data ?? []).filter((e) => e.moniteur_id === id);
  const others = (eleves.data ?? []).filter((e) => e.moniteur_id !== id);
  const refresh = () => { mon.reload(); eleves.reload(); planning.reload(); dispos.reload(); };

  const assign = async () => {
    try { setErr(null); await moniteursService.assign(id, sel); setOpen(false); setSel([]); refresh(); } catch (e) { setErr(getErrorMessage(e)); }
  };
  const toggle = async () => {
    if (!m || !(await confirmAction(m.actif ? 'Désactiver le compte' : 'Réactiver le compte', `${m.prenom} ${m.nom}`))) return;
    try { await moniteursService.update(id, { actif: !m.actif }); mon.reload(); } catch (e) { info('Erreur', getErrorMessage(e)); }
  };
  return (
    <Screen top={false} onRefresh={refresh} refreshing={false}>
      <Async loading={mon.loading && !m} error={mon.error} onRetry={mon.reload}>
        {m && (
          <>
            <Card style={{ alignItems: 'center', gap: spacing.xs }}>
              <UserAvatar name={`${m.prenom} ${m.nom}`} uri={m.photo_url} size={80} />
              <T v="h2">{m.prenom} {m.nom}</T>
              <T color={colors.textSecondary}>{m.email}{m.telephone ? ` · ${m.telephone}` : ''}</T>
              <T v="caption" color={colors.textSecondary}>Permis {m.numero_permis ?? '—'} · {m.specialite ?? '—'}{m.actif ? '' : ' · désactivé'}</T>
            </Card>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <StatCard icon="people" label="Élèves" value={m.nb_eleves ?? 0} /><StatCard icon="checkmark-done" label="Séances réalisées" value={m.nb_seances ?? 0} color={colors.success} />
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <CustomButton title="Modifier" icon="create-outline" variant="secondary" style={{ flex: 1 }} onPress={() => nav.navigate('UserForm', { kind: 'moniteur', id })} />
              <CustomButton title={m.actif ? 'Désactiver' : 'Réactiver'} variant={m.actif ? 'danger' : 'primary'} style={{ flex: 1 }} onPress={toggle} />
            </View>
            <SectionTitle title="Élèves affectés" action="Affecter" onAction={() => { setSel([]); setErr(null); setOpen(true); }} />
            {mine.length ? mine.map((e) => <StudentCard key={e.id} person={e} progression={e.progression} onPress={() => nav.navigate('EleveDetail', { id: e.id })} />) : <T color={colors.textSecondary}>Aucun élève affecté.</T>}
            <SectionTitle title="Disponibilités" action="Gérer" onAction={() => nav.navigate('Disponibilites', { moniteurId: id })} />
            <Card style={{ gap: 4 }}>
              {dispos.data?.length ? DAYS.map((d, i) => { const p = dispos.data!.filter((x) => x.jour_semaine === i + 1); return p.length ? <T key={d}><T v="bodyStrong">{d} : </T>{p.map((x) => `${x.heure_debut}–${x.heure_fin}`).join(', ')}</T> : null; }) : <T color={colors.textSecondary}>Aucune disponibilité définie.</T>}
            </Card>
            <SectionTitle title="Planning à venir" />
            {planning.data?.length ? planning.data.map((r) => <ReservationCard key={r.id} r={r} role="ADMIN" onPress={() => nav.navigate('ReservationDetail', { id: r.id })} />) : <T color={colors.textSecondary}>Aucune séance à venir.</T>}
          </>)}
      </Async>
      <CustomModal visible={open} onClose={() => setOpen(false)} title="Affecter des élèves">
        {others.length === 0 ? <T color={colors.textSecondary}>Tous les élèves actifs sont déjà affectés à ce moniteur.</T> : others.map((e) => {
          const on = sel.includes(e.id);
          return (
            <Pressable key={e.id} onPress={() => setSel(on ? sel.filter((x) => x !== e.id) : [...sel, e.id])} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 6 }}>
              <Ionicons name={on ? 'checkbox' : 'square-outline'} size={24} color={colors.primary} />
              <View style={{ flex: 1 }}><T v="bodyStrong">{e.prenom} {e.nom}</T><T v="caption" color={colors.textSecondary}>Actuellement : {e.moniteur_nom ?? 'aucun moniteur'}</T></View>
            </Pressable>);
        })}
        {err && <ErrorMessage message={err} />}
        <CustomButton title={`Affecter ${sel.length} élève(s)`} disabled={!sel.length} onPress={assign} />
      </CustomModal>
    </Screen>
  );
}
