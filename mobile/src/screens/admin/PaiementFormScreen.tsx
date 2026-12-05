import React, { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Async, EntityForm, Field, Screen } from '../../components';
import { useApi } from '../../hooks/useApi';
import { elevesService } from '../../services/elevesService';
import { paiementsService } from '../../services/miscService';
import { info } from '../../utils/ui';

export default function PaiementFormScreen() {
  const nav = useNavigation();
  const { data, loading, error, reload } = useApi(() => elevesService.list({ actif: 'true' }));
  const fields: Field[] = useMemo(() => [
    { name: 'eleve_id', label: 'Élève', type: 'select', required: true, options: (data ?? []).map((e) => ({ value: String(e.id), label: `${e.prenom} ${e.nom}` })) },
    { name: 'montant', label: 'Montant (DT)', type: 'number', required: true },
    { name: 'methode', label: 'Méthode', type: 'select', required: true, options: ['Espèces', 'Carte', 'Virement', 'Chèque'].map((m) => ({ value: m, label: m })) },
    { name: 'statut', label: 'Statut', type: 'select', required: true, options: [{ value: 'PAYE', label: 'Payé' }, { value: 'EN_ATTENTE', label: 'En attente' }] },
  ], [data]);
  return (
    <Screen top={false}>
      <Async loading={loading && !data} error={error} onRetry={reload} isEmpty={!data?.length} empty={{ icon: 'people-outline', title: 'Aucun élève actif', message: "Créez d'abord un élève." }}>
        <EntityForm fields={fields} submitLabel="Enregistrer le paiement" initial={{ statut: 'PAYE' }}
          onSubmit={async (v) => { await paiementsService.create({ eleve_id: Number(v.eleve_id), montant: Number(v.montant.replace(',', '.')), methode: v.methode, statut: v.statut }); info('Paiement enregistré'); nav.goBack(); }} />
      </Async>
    </Screen>
  );
}
