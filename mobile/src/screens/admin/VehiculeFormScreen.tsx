import React from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Async, EntityForm, Field, Screen } from '../../components';
import { useApi } from '../../hooks/useApi';
import { vehiculesService } from '../../services/vehiculesService';
import { info } from '../../utils/ui';

const FIELDS: Field[] = [
  { name: 'immatriculation', label: 'Immatriculation', required: true }, { name: 'marque', label: 'Marque', required: true }, { name: 'modele', label: 'Modèle', required: true },
  { name: 'etat', label: 'État du véhicule', type: 'select', required: true, options: [{ value: 'BON', label: 'Bon état' }, { value: 'A_VERIFIER', label: 'À vérifier' }, { value: 'EN_PANNE', label: 'En panne' }] },
  { name: 'disponible', label: 'Disponibilité', type: 'select', required: true, options: [{ value: 'true', label: 'Disponible' }, { value: 'false', label: 'Indisponible' }] },
];

export default function VehiculeFormScreen() {
  const nav = useNavigation();
  const id: number | undefined = useRoute<any>().params?.id; // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, loading, error, reload } = useApi(() => (id ? vehiculesService.get(id) : Promise.resolve(null)), [id]);
  return (
    <Screen top={false}>
      <Async loading={!!id && loading && !data} error={error} onRetry={reload}>
        <EntityForm key={data?.id ?? 'new'} fields={FIELDS} submitLabel={id ? 'Enregistrer' : 'Ajouter le véhicule'}
          initial={data ? { immatriculation: data.immatriculation, marque: data.marque, modele: data.modele, etat: data.etat, disponible: String(data.disponible) } : { etat: 'BON', disponible: 'true' }}
          onSubmit={async (v) => {
            const body = { ...v, disponible: v.disponible === 'true' };
            await (id ? vehiculesService.update(id, body) : vehiculesService.create(body));
            info(id ? 'Véhicule modifié' : 'Véhicule ajouté'); nav.goBack();
          }} />
      </Async>
    </Screen>
  );
}
