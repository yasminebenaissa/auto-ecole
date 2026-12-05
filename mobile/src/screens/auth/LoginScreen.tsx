import React from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { colors } from '../../constants/colors';
import { AuthLayout, CustomButton, ErrorMessage, FormInput, T } from '../../components';
import { useAppDispatch, useAppSelector } from '../../store';
import { login } from '../../store/slices/authSlice';

const schema = z.object({ email: z.string().min(1, 'Email requis').email('Email invalide'), password: z.string().min(1, 'Mot de passe requis') });
type Form = z.infer<typeof schema>;

export default function LoginScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);
  const { control, handleSubmit } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });
  return (
    <AuthLayout title="Connexion" subtitle="Heureux de vous revoir 👋">
      <FormInput control={control} name="email" label="Email" icon="mail-outline" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <FormInput control={control} name="password" label="Mot de passe" icon="lock-closed-outline" secure autoCapitalize="none" />
      {error && <ErrorMessage message={error} />}
      <CustomButton title="Se connecter" loading={loading} onPress={handleSubmit((v) => dispatch(login(v)))} />
      <Pressable onPress={() => nav.navigate('ForgotPassword')} style={{ alignSelf: 'center' }}><T v="bodyStrong" color={colors.primary}>Mot de passe oublié ?</T></Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
        <T color={colors.textSecondary}>Pas encore de compte ?</T>
        <Pressable onPress={() => nav.navigate('Register')}><T v="bodyStrong" color={colors.primary}>S'inscrire</T></Pressable>
      </View>
    </AuthLayout>
  );
}
