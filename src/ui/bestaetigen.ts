import { Alert, Platform } from 'react-native';

/** Ja/Nein-Abfrage, die auch im Browser funktioniert. */
export function bestaetigen(titel: string, text: string, jaText: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(globalThis.confirm?.(`${titel}\n\n${text}`) ?? false);
  }
  return new Promise((resolve) =>
    Alert.alert(titel, text, [
      { text: 'Abbrechen', style: 'cancel', onPress: () => resolve(false) },
      { text: jaText, style: 'destructive', onPress: () => resolve(true) },
    ]),
  );
}

export function melden(titel: string, text: string): void {
  if (Platform.OS === 'web') globalThis.alert?.(`${titel}\n\n${text}`);
  else Alert.alert(titel, text);
}
