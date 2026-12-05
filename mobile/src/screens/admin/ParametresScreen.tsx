import React, { useState } from 'react';
import { Switch, View } from 'react-native';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { Async, Badge, Card, EntityForm, Field, Screen, SearchBar, SectionTitle, T } from '../../components';
import { useApi, useDebounce } from '../../hooks/useApi';
import { adminService } from '../../services/miscService';
import { getErrorMessage } from '../../services/api';
import { useAppSelector } from '../../store';
import { info } from '../../utils/ui';

const FIELDS: Field[] = [
  { name: 'nom_auto_ecole', label: "Nom de l'auto-école", required: true }, { name: 'telephone', label: 'Téléphone', type: 'phone' }, { name: 'adresse', label: 'Adresse' },
  { name: 'delai_annulation_h', label: "Délai minimum d'annulation par l'élève (heures)", type: 'number', required: true },
];
const ROLES: Record<string, string> = { ADMIN: 'Admin', MONITEUR: 'Moniteur', ELEVE: 'Élève' };

export default function ParametresScreen() {
  const me = useAppSelector((s) => s.auth.user)!;
  const [q, setQ] = useState('');
  const dq = useDebounce(q);
  const params = useApi(() => adminService.params());
  const users = useApi(() => adminService.users(dq || undefined), [dq]);
  const toggle = async (id: number, actif: boolean) => { try { await adminService.setActif(id, actif); users.reload(); } catch (e) { info('Erreur', getErrorMessage(e)); } };
  return (
    <Screen top={false}>
      <SectionTitle title="Informations de l'auto-école et paramètres" />
      <Async loading={params.loading && !params.data} error={params.error} onRetry={params.reload}>
        {params.data && <EntityForm key={params.data.nom_auto_ecole} fields={FIELDS} submitLabel="Enregistrer" initial={params.data}
          onSubmit={async (v) => { await adminService.saveParams(v); info('Paramètres enregistrés'); params.reload(); }} />}
      </Async>
      <SectionTitle title="Gestion des comptes" />
      <SearchBar value={q} onChangeText={setQ} placeholder="Rechercher un compte…" />
      <Async loading={users.loading && !users.data} error={users.error} onRetry={users.reload} isEmpty={!users.data?.length} empty={{ icon: 'people-outline', title: 'Aucun compte' }}>
        <View style={{ gap: 10 }}>
          {(users.data ?? []).map((u) => (
            <Card key={u.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="bodyStrong">{u.prenom} {u.nom}</T><T v="caption" color={colors.textSecondary}>{u.email}</T>
                <Badge label={ROLES[u.role]} color={colors.primary} />
              </View>
              <Switch value={u.actif} disabled={u.id === me.id} onValueChange={(v) => toggle(u.id, v)} trackColor={{ true: colors.success }} />
            </Card>))}
        </View>
      </Async>
    </Screen>
  );
}
