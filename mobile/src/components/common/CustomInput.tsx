import React, { useState } from 'react';
import { Pressable, TextInput, TextInputProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { radius, spacing } from '../../constants/spacing';
import { T } from './Text';
import { IconName } from './CustomButton';

export type InputProps = TextInputProps & { label?: string; error?: string; icon?: IconName; secure?: boolean };

export function CustomInput({ label, error, icon, secure, style, multiline, ...rest }: InputProps) {
  const [show, setShow] = useState(false);
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: spacing.xs }}>
      {label && <T v="bodyStrong">{label}</T>}
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1.5,
        borderColor: error ? colors.danger : focus ? colors.primary : colors.border, paddingHorizontal: spacing.md, minHeight: multiline ? 96 : 52 }}>
        {icon && <Ionicons name={icon} size={20} color={colors.textSecondary} style={{ marginRight: spacing.sm }} />}
        <TextInput {...rest} multiline={multiline} secureTextEntry={secure && !show} placeholderTextColor="#94A3B8"
          onFocus={(e) => { setFocus(true); rest.onFocus?.(e); }} onBlur={(e) => { setFocus(false); rest.onBlur?.(e); }}
          style={[{ flex: 1, fontSize: 15, color: colors.night, paddingVertical: spacing.md, textAlignVertical: multiline ? 'top' : 'center' }, style]} />
        {secure && (
          <Pressable onPress={() => setShow(!show)} hitSlop={10} accessibilityLabel="Afficher ou masquer le mot de passe">
            <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
          </Pressable>)}
      </View>
      {error && <T v="caption" color={colors.danger}>{error}</T>}
    </View>
  );
}
