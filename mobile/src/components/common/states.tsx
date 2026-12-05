import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';
import { spacing } from '../../constants/spacing';
import { T } from './Text';
import { CustomButton, IconName } from './CustomButton';

export const LoadingScreen = ({ label }: { label?: string }) => (
  <View style={{ flex: 1, minHeight: 200, alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
    <ActivityIndicator size="large" color={colors.primary} />{label && <T color={colors.textSecondary}>{label}</T>}
  </View>
);

export const EmptyState = ({ icon = 'file-tray-outline', title, message, actionLabel, onAction }:
  { icon?: IconName; title: string; message?: string; actionLabel?: string; onAction?: () => void }) => (
  <View style={{ alignItems: 'center', padding: spacing.xl, gap: spacing.sm }}>
    <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={30} color={colors.primary} />
    </View>
    <T v="h3" center>{title}</T>
    {message && <T color={colors.textSecondary} center>{message}</T>}
    {actionLabel && onAction && <CustomButton title={actionLabel} onPress={onAction} small style={{ marginTop: spacing.sm }} />}
  </View>
);

export const ErrorMessage = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <View style={{ backgroundColor: '#FEF2F2', borderRadius: 12, padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: '#FECACA' }}>
    <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
      <Ionicons name="alert-circle" size={20} color={colors.danger} />
      <T color={colors.danger} style={{ flex: 1 }}>{message}</T>
    </View>
    {onRetry && <CustomButton title="Réessayer" variant="danger" small onPress={onRetry} />}
  </View>
);

// Gère les 3 états d'une requête : chargement, erreur, vide — sinon affiche le contenu.
export function Async({ loading, error, onRetry, isEmpty, empty, children }: {
  loading: boolean; error: string | null; onRetry: () => void; isEmpty?: boolean;
  empty?: { icon?: IconName; title: string; message?: string; actionLabel?: string; onAction?: () => void }; children: React.ReactNode;
}) {
  if (loading) return <LoadingScreen />;
  if (error) return <ErrorMessage message={error} onRetry={onRetry} />;
  if (isEmpty && empty) return <EmptyState {...empty} />;
  return <>{children}</>;
}
