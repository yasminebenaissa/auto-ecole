import React, { useMemo, useState } from 'react';
import { Image, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { getErrorMessage } from '../../services/api';
import { pickImage } from '../../utils/ui';
import { CustomButton } from '../common/CustomButton';
import { ErrorMessage } from '../common/states';
import { Chips } from '../common/ui';
import { T } from '../common/Text';
import { FormInput } from './FormInput';

export type Field = {
  name: string; label: string; type?: 'text' | 'email' | 'password' | 'phone' | 'number' | 'select' | 'date' | 'image';
  required?: boolean; options?: { value: string; label: string }[]; multiline?: boolean; placeholder?: string;
};
type Values = Record<string, string>;

function rule(f: Field) {
  let s = z.string();
  if (f.required) s = s.min(1, 'Champ requis');
  if (f.type === 'email') s = s.email('Email invalide');
  if (f.type === 'password') s = s.min(8, '8 caractères minimum');
  if (f.type === 'phone') s = s.regex(/^[0-9+\s().-]{8,20}$/, 'Téléphone invalide');
  if (f.type === 'number') s = s.regex(/^\d+([.,]\d{1,2})?$/, 'Nombre invalide');
  if (f.type === 'date') s = s.regex(/^\d{4}-\d{2}-\d{2}$/, 'Format attendu : AAAA-MM-JJ');
  return f.required ? s : s.or(z.literal(''));
}

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [err, setErr] = useState<string | null>(null);
  return (
    <View style={{ gap: spacing.sm }}>
      <T v="bodyStrong">{label}</T>
      {!!value && <Image source={{ uri: value }} style={{ width: 96, height: 96, borderRadius: 16 }} />}
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <CustomButton small variant="secondary" icon="image-outline" title={value ? 'Changer la photo' : 'Choisir une photo'}
          onPress={async () => { try { setErr(null); const p = await pickImage(); if (p) onChange(p); } catch (e) { setErr(getErrorMessage(e)); } }} />
        {!!value && <CustomButton small variant="ghost" title="Retirer" onPress={() => onChange('')} />}
      </View>
      {err && <T v="caption" color={colors.danger}>{err}</T>}
    </View>
  );
}

// Formulaire générique : validation Zod + React Hook Form, état de chargement, erreur serveur.
export function EntityForm({ fields, initial = {}, submitLabel, onSubmit }: { fields: Field[]; initial?: Values; submitLabel: string; onSubmit: (v: Values) => Promise<void> | void }) {
  const schema = useMemo(() => z.object(Object.fromEntries(fields.map((f) => [f.name, rule(f)]))), [fields]);
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema as never) as never,
    defaultValues: Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? ''])),
  });
  const [err, setErr] = useState<string | null>(null);
  const submit = handleSubmit(async (v) => { setErr(null); try { await onSubmit(v); } catch (e) { setErr(getErrorMessage(e)); } });
  return (
    <View style={{ gap: spacing.md }}>
      {fields.map((f) => {
        if (f.type === 'select' || f.type === 'image') {
          return (
            <Controller key={f.name} control={control} name={f.name} render={({ field: { value, onChange }, fieldState: { error } }) => (
              <View style={{ gap: spacing.xs }}>
                {f.type === 'image' ? <ImageField label={f.label} value={value} onChange={onChange} /> : (
                  <><T v="bodyStrong">{f.label}{f.required ? ' *' : ''}</T><Chips options={f.options ?? []} value={value || null} onChange={onChange} /></>)}
                {error && <T v="caption" color={colors.danger}>{error.message}</T>}
              </View>)} />);
        }
        const kb = f.type === 'email' ? 'email-address' : f.type === 'phone' ? 'phone-pad' : f.type === 'number' ? 'decimal-pad' : 'default';
        return <FormInput key={f.name} control={control} name={f.name} label={f.label + (f.required ? ' *' : '')} keyboardType={kb} placeholder={f.placeholder}
          autoCapitalize={f.type === 'email' || f.type === 'password' ? 'none' : 'sentences'} secure={f.type === 'password'} multiline={f.multiline} />;
      })}
      {err && <ErrorMessage message={err} />}
      <CustomButton title={submitLabel} onPress={submit} loading={isSubmitting} />
    </View>
  );
}
