import React, { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Async, EntityForm, Field, Screen } from '../../components';
import { useApi } from '../../hooks/useApi';
import { vehiculesService } from '../../services/vehiculesService';
import { incidentsService } from '../../services/miscService';
import { todayISO } from '../../utils/format';
import { info } from '../../utils/ui';

const TYPES = ['Panne', 'Accident', 'Dommage carrosserie', 'Pneu', 'Autre'];

export default function NouvelIncidentScreen() {
  const nav = useNavigation();
  const { data, loading, error, reload } = useApi(() => vehiculesService.list());
  const fields: Field[] = useMemo(() => [
    { name: 'vehicule_id', label: 'Véhicule', type: 'select', required: true, options: (data ?? []).map((v) => ({ value: String(v.id), label: `${v.marque} ${v.modele} (${v.immatriculation})` })) },
    { name: 'type', label: "Type d'incident", type: 'select', required: true, options: TYPES.map((t) => ({ value: t, label: t })) },
    { name: 'description', label: 'Description', required: true, multiline: true },
    { name: 'date_incident', label: "Date de l'incident", type: 'date', required: true },
    { name: 'photo_url', label: 'Photo (facultative)', type: 'image' },
  ], [data]);
  return (
    <Screen top={false}>
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!data?.length} empty={{ icon: 'car-outline', title: 'Aucun véhicule', message: "Aucun véhicule n'est enregistré." }}>
        <EntityForm fields={fields} submitLabel="Signaler l'incident" initial={{ date_incident: todayISO() }}
          onSubmit={async (v) => { await incidentsService.create({ ...v, vehicule_id: Number(v.vehicule_id), photo_url: v.photo_url || null }); info('Incident signalé', 'Les administrateurs ont été notifiés.'); nav.goBack(); }} />
      </Async>
    </Screen>
  );
}
