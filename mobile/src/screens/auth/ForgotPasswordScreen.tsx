import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { colors } from '../../constants/colors';
import { AuthLayout, CustomButton, ErrorMessage, FormInput, T } from '../../components';
import { authService } from '../../services/authService';
import { getErrorMessage } from '../../services/api';

const schema = z.object({ email: z.string().min(1, 'Email requis').email('Email invalide') });

export default function ForgotPasswordScreen() {
  const nav = useNavigation<any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<{ email: string }>({ resolver: zodResolver(schema), defaultValues: { email: '' } });
  const submit = handleSubmit(async ({ email }) => {
    setError(null);
    try { setSent((await authService.forgotPassword(email)).message); } catch (e) { setError(getErrorMessage(e)); }
  });
  return (
    <AuthLayout title="Mot de passe oublié" subtitle="Nous vous enverrons les instructions par email">
      {sent ? (
        <View style={{ alignItems: 'center', gap: 12 }}>
          <Ionicons name="checkmark-circle" size={56} color={colors.success} />
          <T center>{sent}</T>
          <CustomButton title="Retour à la connexion" onPress={() => nav.goBack()} style={{ alignSelf: 'stretch' }} />
        </View>
      ) : (
        <>
          <FormInput control={control} name="email" label="Email" icon="mail-outline" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
          {error && <ErrorMessage message={error} />}
          <CustomButton title="Envoyer" loading={isSubmitting} onPress={submit} />
          <Pressable onPress={() => nav.goBack()} style={{ alignSelf: 'center' }}><T v="bodyStrong" color={colors.primary}>Retour</T></Pressable>
        </>)}
    </AuthLayout>
  );
}
