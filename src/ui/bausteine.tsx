import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { abstand, farben, radius } from './theme';

export function Seite({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={s.seite} contentContainerStyle={s.inhalt} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Karte({ titel, children }: { titel?: string; children: ReactNode }) {
  return (
    <View style={s.karte}>
      {titel ? <Text style={s.kartenTitel}>{titel}</Text> : null}
      {children}
    </View>
  );
}

export function Auswahl<T extends string | number>({
  optionen,
  wert,
  onWahl,
}: {
  optionen: { wert: T; text: string; aus?: boolean }[];
  wert: T;
  onWahl: (w: T) => void;
}) {
  return (
    <View style={s.chips}>
      {optionen.map((o) => {
        const aktiv = o.wert === wert;
        return (
          <Pressable
            key={String(o.wert)}
            accessibilityRole="button"
            accessibilityState={{ selected: aktiv, disabled: o.aus }}
            disabled={o.aus}
            onPress={() => onWahl(o.wert)}
            style={[s.chip, aktiv && s.chipAktiv, o.aus && s.chipAus]}
          >
            <Text style={[s.chipText, aktiv && s.chipTextAktiv]}>{o.text}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Feld({ label, hinweis, ...rest }: TextInputProps & { label: string; hinweis?: string }) {
  return (
    <View style={{ marginBottom: abstand.m }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={farben.textLeise} style={s.eingabe} {...rest} />
      {hinweis ? <Text style={s.hinweis}>{hinweis}</Text> : null}
    </View>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={s.label}>{children}</Text>;
}

export function Knopf({
  text,
  onPress,
  art = 'primaer',
}: {
  text: string;
  onPress: () => void;
  art?: 'primaer' | 'sekundaer' | 'gefahr';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.knopf, art === 'sekundaer' && s.knopfSek, art === 'gefahr' && s.knopfGefahr, pressed && { opacity: 0.8 }]}
    >
      <Text style={[s.knopfText, art !== 'primaer' && { color: art === 'gefahr' ? '#fff' : farben.text }]}>{text}</Text>
    </Pressable>
  );
}

export function Hinweis({ children }: { children: ReactNode }) {
  return <Text style={s.fussHinweis}>{children}</Text>;
}

export const s = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: abstand.m, paddingBottom: abstand.l * 2, gap: abstand.m },
  karte: { backgroundColor: farben.karte, borderRadius: radius, padding: abstand.m, borderWidth: 1, borderColor: farben.rand },
  kartenTitel: { fontSize: 17, fontWeight: '700', color: farben.text, marginBottom: abstand.s + 4 },
  label: { fontSize: 14, fontWeight: '600', color: farben.textLeise, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: abstand.m },
  chip: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: farben.rand, backgroundColor: '#fff', minHeight: 44, justifyContent: 'center' },
  chipAktiv: { backgroundColor: farben.dunkel, borderColor: farben.dunkel },
  chipAus: { opacity: 0.35 },
  chipText: { fontSize: 15, color: farben.text, fontWeight: '500' },
  chipTextAktiv: { color: '#fff' },
  eingabe: { borderWidth: 1, borderColor: farben.rand, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, fontSize: 17, color: farben.text, backgroundColor: '#fff' },
  hinweis: { fontSize: 13, color: farben.textLeise, marginTop: 4 },
  knopf: { backgroundColor: farben.akzent, borderRadius: 10, paddingVertical: 14, alignItems: 'center', minHeight: 48 },
  knopfSek: { backgroundColor: '#fff', borderWidth: 1, borderColor: farben.rand },
  knopfGefahr: { backgroundColor: farben.fehler },
  knopfText: { fontSize: 16, fontWeight: '700', color: farben.akzentText },
  fussHinweis: { fontSize: 12, color: farben.textLeise, lineHeight: 17 },
});
