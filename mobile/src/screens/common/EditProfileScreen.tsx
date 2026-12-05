import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { EntityForm, Field, Screen } from '../../components';
import { authService } from '../../services/authService';
import { useAppDispatch, useAppSelector } from '../../store';
import { setUser } from '../../store/slices/authSlice';
import { info } from '../../utils/ui';

const FIELDS: Field[] = [
  { name: 'photo_url', label: 'Photo de profil', type: 'image' },
  { name: 'prenom', label: 'Prénom', required: true }, { name: 'nom', label: 'Nom', required: true },
  { name: 'telephone', label: 'Téléphone', type: 'phone' },
];

export default function EditProfileScreen() {
  const nav = useNavigation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user)!;
  return (
    <Screen top={false}>
      <EntityForm fields={FIELDS} submitLabel="Enregistrer" initial={{ photo_url: user.photo_url ?? '', prenom: user.prenom, nom: user.nom, telephone: user.telephone ?? '' }}
        onSubmit={async (v) => {
          dispatch(setUser(await authService.updateMe({ ...v, photo_url: v.photo_url || null, telephone: v.telephone || null })));
          info('Profil mis à jour'); nav.goBack();
        }} />
    </Screen>
  );
}
