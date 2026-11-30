import { StyleSheet, Text, View } from 'react-native';
import { FARBCODES, KETTE_GK8, SCHAEKEL_SEITENLAST } from '../../lib/daten';
import { formatT } from '../../lib/tragfaehigkeit';
import { Hinweis, Karte, Seite } from '../../ui/bausteine';
import { farben } from '../../ui/theme';

const FAKTOREN: [string, string, string][] = [
  ['1 Strang, direkt', '1,0', '–'],
  ['2 Stränge', '1,4', '1,0'],
  ['3 und 4 Stränge', '2,1', '1,5'],
  ['Umgelegt (Textil, 1 Strang)', '1,4', '1,0'],
];

export default function Wissen() {
  return (
    <Seite>
      <Karte titel="Farbcode Hebebänder & Rundschlingen">
        {FARBCODES.map((f) => (
          <View key={f.farbe} style={st.zeile}>
            <View style={[st.punkt, { backgroundColor: f.hex }]} />
            <Text style={st.k}>{f.farbe}</Text>
            <Text style={st.v}>{f.tonnen}</Text>
          </View>
        ))}
        <Hinweis>Tragfähigkeit direkt, Einzelstrang (EN 1492-1/-2). Maßgeblich ist das Etikett.</Hinweis>
      </Karte>

      <Karte titel="Belastungsfaktoren">
        <View style={st.zeile}>
          <Text style={[st.k, st.kopf]}>Anschlag</Text>
          <Text style={[st.spalte, st.kopf]}>0–45°</Text>
          <Text style={[st.spalte, st.kopf]}>45–60°</Text>
        </View>
        {FAKTOREN.map(([a, b, c]) => (
          <View key={a} style={st.zeile}>
            <Text style={st.k}>{a}</Text>
            <Text style={st.spalte}>{b}</Text>
            <Text style={st.spalte}>{c}</Text>
          </View>
        ))}
        <Hinweis>Umgelegt, parallel (bis ca. 7°): 2,0. Geschnürt: zusätzlich × 0,8. Über 60° unzulässig.</Hinweis>
      </Karte>

      <Karte titel="Kette Güteklasse 8 – Einzelstrang">
        {KETTE_GK8.map((k) => (
          <View key={k.nenndicke} style={st.zeile}>
            <Text style={st.k}>{k.nenndicke} mm</Text>
            <Text style={st.v}>{formatT(k.tonnen)} t</Text>
          </View>
        ))}
        <Hinweis>Nach EN 818-2. Maßgeblich ist der Anhänger am Kettengehänge.</Hinweis>
      </Karte>

      <Karte titel="Schäkel – seitliche Belastung">
        {SCHAEKEL_SEITENLAST.map((s) => (
          <View key={s.winkel} style={st.zeile}>
            <Text style={st.k}>{s.winkel}</Text>
            <Text style={st.v}>{s.prozent} %</Text>
          </View>
        ))}
        <Hinweis>Übliche Herstellerangabe. Immer das Datenblatt des Schäkel-Herstellers beachten.</Hinweis>
      </Karte>

      <Karte titel="Wichtiger Hinweis">
        <Text style={st.text}>
          Diese App ist ein Hilfsmittel und ersetzt weder die Kennzeichnung und Betriebsanleitung des Herstellers noch die
          Unterweisung, die Gefährdungsbeurteilung oder die Prüfung durch eine befähigte Person. Alle Angaben ohne Gewähr.
        </Text>
      </Karte>
    </Seite>
  );
}

const st = StyleSheet.create({
  zeile: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#EEF0F3', gap: 10 },
  punkt: { width: 22, height: 22, borderRadius: 11 },
  k: { flex: 1, fontSize: 15, color: farben.text },
  v: { fontSize: 15, fontWeight: '700', color: farben.text },
  spalte: { width: 64, textAlign: 'right', fontSize: 15, fontWeight: '600', color: farben.text },
  kopf: { color: farben.textLeise, fontWeight: '700' },
  text: { fontSize: 15, lineHeight: 22, color: farben.text },
});
