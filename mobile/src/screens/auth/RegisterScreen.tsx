import React from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { colors } from '../../constants/colors';
import { AuthLayout, CustomButton, ErrorMessage, FormInput, T } from '../../components';
import { useAppDispatch, useAppSelector } from '../../store';
import { register } from '../../store/slices/authSlice';

const schema = z.object({
  nom: z.string().trim().min(1, 'Nom requis'), prenom: z.string().trim().min(1, 'Prénom requis'),
  email: z.string().min(1, 'Email requis').email('Email invalide'),
  telephone: z.string().regex(/^[0-9+\s().-]{8,20}$/, 'Téléphone invalide').or(z.literal('')),
  password: z.string().min(8, '8 caractères minimum'), confirm: z.string().min(1, 'Confirmation requise'),
}).refine((d) => d.password === d.confirm, { message: 'Les mots de passe ne correspondent pas', path: ['confirm'] });
type Form = z.infer<typeof schema>;

export default function RegisterScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);
  const { control, handleSubmit } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { nom: '', prenom: '', email: '', telephone: '', password: '', confirm: '' } });
  const submit = handleSubmit(({ confirm, ...v }) => dispatch(register(v)));
  return (
    <AuthLayout title="Créer un compte" subtitle="Inscription élève">
      <FormInput control={control} name="nom" label="Nom" icon="person-outline" />
      <FormInput control={control} name="prenom" label="Prénom" icon="person-outline" />
      <FormInput control={control} name="email" label="Email" icon="mail-outline" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <FormInput control={control} name="telephone" label="Téléphone" icon="call-outline" keyboardType="phone-pad" />
      <FormInput control={control} name="password" label="Mot de passe" icon="lock-closed-outline" secure autoCapitalize="none" />
      <FormInput control={control} name="confirm" label="Confirmer le mot de passe" icon="lock-closed-outline" secure autoCapitalize="none" />
      {error && <ErrorMessage message={error} />}
      <CustomButton title="Créer un compte" loading={loading} onPress={submit} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
        <T color={colors.textSecondary}>Déjà inscrit ?</T>
        <Pressable onPress={() => nav.goBack()}><T v="bodyStrong" color={colors.primary}>Se connecter</T></Pressable>
      </View>
    </AuthLayout>
  );
}
