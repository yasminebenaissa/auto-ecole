import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export const confirmAction = (title: string, message: string, confirmLabel = 'Confirmer') =>
  new Promise<boolean>((resolve) =>
    Alert.alert(title, message, [
      { text: 'Retour', style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) }));

export const info = (title: string, message?: string) => Alert.alert(title, message);

// Retourne l'image choisie sous forme de data-URI (envoyée au backend), ou null si annulé.
export async function pickImage(): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error("Autorisez l'accès aux photos dans les réglages du téléphone.");
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.3, base64: true, allowsEditing: true, aspect: [1, 1] });
  if (r.canceled || !r.assets[0].base64) return null;
  return `data:${r.assets[0].mimeType ?? 'image/jpeg'};base64,${r.assets[0].base64}`;
}
