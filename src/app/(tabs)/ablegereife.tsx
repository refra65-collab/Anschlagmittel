import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ABLEGEREIFE } from '../../lib/daten';
import { ART_NAMEN, type Art } from '../../lib/pruefbuch';
import { Auswahl, Hinweis, Karte, Knopf, Seite } from '../../ui/bausteine';
import { farben } from '../../ui/theme';

type CheckArt = Exclude<Art, 'sonstiges'>;

export default function Ablegereife() {
  const [art, setArt] = useState<CheckArt>('kette');
  const [haken, setHaken] = useState<Set<number>>(new Set());
  const kriterien = ABLEGEREIFE[art];

  const wechsel = (a: CheckArt) => {
    setArt(a);
    setHaken(new Set());
  };
  const umschalten = (i: number) =>
    setHaken((alt) => {
      const neu = new Set(alt);
      neu.has(i) ? neu.delete(i) : neu.add(i);
      return neu;
    });

  return (
    <Seite>
      <Auswahl<CheckArt>
        optionen={(Object.keys(ABLEGEREIFE) as CheckArt[]).map((a) => ({ wert: a, text: ART_NAMEN[a] }))}
        wert={art}
        onWahl={wechsel}
      />

      <Karte titel="Trifft einer dieser Punkte zu?">
        {kriterien.map((k, i) => {
          const an = haken.has(i);
          return (
            <Pressable
              key={k}
              onPress={() => umschalten(i)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: an }}
              style={st.punkt}
            >
              <View style={[st.box, an && st.boxAn]}>{an ? <Text style={st.x}>✕</Text> : null}</View>
              <Text style={st.text}>{k}</Text>
            </Pressable>
          );
        })}
      </Karte>

      {haken.size > 0 ? (
        <View style={[st.banner, { backgroundColor: farben.fehler }]}>
          <Text style={st.bannerTitel}>Ablegereif – nicht mehr verwenden!</Text>
          <Text style={st.bannerText}>Aussondern, kennzeichnen und der befähigten Person melden.</Text>
        </View>
      ) : (
        <View style={[st.banner, { backgroundColor: farben.dunkel }]}>
          <Text style={st.bannerTitel}>Kein Mangel angekreuzt</Text>
          <Text style={st.bannerText}>Bei Zweifeln immer: nicht benutzen und prüfen lassen.</Text>
        </View>
      )}

      {haken.size > 0 ? <Knopf art="sekundaer" text="Zurücksetzen" onPress={() => setHaken(new Set())} /> : null}
      <Hinweis>
        Kurzfassung als Gedankenstütze für die Sichtprüfung vor Gebrauch, angelehnt an DGUV Regel 109-017. Ersetzt nicht die
        Herstellerangaben und nicht die regelmäßige Prüfung durch eine befähigte Person.
      </Hinweis>
    </Seite>
  );
}

const st = StyleSheet.create({
  punkt: { flexDirection: 'row', gap: 12, paddingVertical: 10, alignItems: 'flex-start', minHeight: 44 },
  box: { width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: farben.rand, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  boxAn: { backgroundColor: farben.fehler, borderColor: farben.fehler },
  x: { color: '#fff', fontWeight: '800', fontSize: 14 },
  text: { flex: 1, fontSize: 16, lineHeight: 22, color: farben.text },
  banner: { borderRadius: 12, padding: 16 },
  bannerTitel: { color: '#fff', fontSize: 18, fontWeight: '800' },
  bannerText: { color: '#fff', fontSize: 14, marginTop: 4 },
});
