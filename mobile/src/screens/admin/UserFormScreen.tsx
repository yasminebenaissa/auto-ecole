import React, { useMemo } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Async, EntityForm, Field, Screen } from '../../components';
import { useApi } from '../../hooks/useApi';
import { elevesService } from '../../services/elevesService';
import { moniteursService } from '../../services/moniteursService';
import { info } from '../../utils/ui';

// Création / modification d'un élève ou d'un moniteur (params : kind = 'eleve' | 'moniteur', id optionnel).
export default function UserFormScreen() {
  const nav = useNavigation();
  const { kind, id } = useRoute<any>().params as { kind: 'eleve' | 'moniteur'; id?: number }; // eslint-disable-line @typescript-eslint/no-explicit-any
  const isEleve = kind === 'eleve', edit = !!id;
  const rec = useApi(() => (edit ? (isEleve ? elevesService.get(id!) : moniteursService.get(id!)) : Promise.resolve(null)), [id]);
  const mons = useApi(() => (isEleve ? moniteursService.list() : Promise.resolve([])), [isEleve]);

  const fields: Field[] = useMemo(() => [
    { name: 'prenom', label: 'Prénom', required: true }, { name: 'nom', label: 'Nom', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'telephone', label: 'Téléphone', type: 'phone' },
    ...(edit ? [] : [{ name: 'password', label: 'Mot de passe initial', type: 'password', required: true } as Field]),
    ...(isEleve ? [
      { name: 'seances_prevues', label: 'Séances prévues', type: 'number', required: true } as Field,
      { name: 'moniteur_id', label: 'Moniteur affecté', type: 'select', options: [{ value: '0', label: 'Aucun' }, ...(mons.data ?? []).filter((m) => m.actif).map((m) => ({ value: String(m.id), label: `${m.prenom} ${m.nom}` }))] } as Field,
    ] : [{ name: 'numero_permis', label: 'N° de permis' } as Field, { name: 'specialite', label: 'Spécialité' } as Field]),
  ], [edit, isEleve, mons.data]);

  const r = rec.data;
  const initial: Record<string, string> = r ? { prenom: r.prenom, nom: r.nom, email: r.email ?? '', telephone: r.telephone ?? '', seances_prevues: String(r.seances_prevues ?? 20), moniteur_id: String(r.moniteur_id ?? 0), numero_permis: r.numero_permis ?? '', specialite: r.specialite ?? '' } : { seances_prevues: '20', moniteur_id: '0' };
  const loading = (edit && rec.loading && !r) || (mons.loading && !mons.data);

  return (
    <Screen top={false}>
      <Async loading={loading} error={rec.error ?? mons.error} onRetry={() => { rec.reload(); mons.reload(); }}>
        <EntityForm key={`${r?.id ?? 'new'}-${mons.data?.length ?? 0}`} fields={fields} initial={initial} submitLabel={edit ? 'Enregistrer' : 'Créer le compte'}
          onSubmit={async (v) => {
            const body: Record<string, unknown> = { prenom: v.prenom, nom: v.nom, email: v.email, telephone: v.telephone || null };
            if (!edit) body.password = v.password;
            if (isEleve) { body.seances_prevues = Number(v.seances_prevues); body.moniteur_id = v.moniteur_id && v.moniteur_id !== '0' ? Number(v.moniteur_id) : null; }
            else { body.numero_permis = v.numero_permis || null; body.specialite = v.specialite || null; }
            const svc: any = isEleve ? elevesService : moniteursService; // eslint-disable-line @typescript-eslint/no-explicit-any
            await (edit ? svc.update(id, body) : svc.create(body));
            info(edit ? 'Modifications enregistrées' : 'Compte créé'); nav.goBack();
          }} />
      </Async>
    </Screen>
  );
}
