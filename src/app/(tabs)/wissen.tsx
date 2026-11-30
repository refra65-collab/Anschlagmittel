import { StyleSheet, Text, View } from 'react-native';
import { DGUV_QUELLEN, FARBCODES, KETTE_GK8, SEIL_N } from '../../lib/tabellen';
import { formatLast } from '../../lib/tragfaehigkeit';
import { Hinweis, Karte, Seite } from '../../ui/bausteine';
import { farben } from '../../ui/theme';

function DurchmesserKarte({ titel, t, hinweis }: { titel: string; t: typeof KETTE_GK8; hinweis: string }) {
  return (
    <Karte titel={titel}>
      <View style={st.zeile}>
        <Text style={[st.k, st.kopf]}>mm</Text>
        <Text style={[st.spalte, st.kopf]}>1 Strang</Text>
        <Text style={[st.spalte, st.kopf]}>2 Str. ≤45°</Text>
        <Text style={[st.spalte, st.kopf]}>2 Str. ≤60°</Text>
      </View>
      {Object.entries(t.direkt).map(([d, z]) => (
        <View key={d} style={st.zeile}>
          <Text style={st.k}>{d}</Text>
          <Text style={st.spalte}>{formatLast(z[0])}</Text>
          <Text style={st.spalte}>{formatLast(z[1])}</Text>
          <Text style={st.spalte}>{formatLast(z[2])}</Text>
        </View>
      ))}
      <Hinweis>{hinweis}</Hinweis>
    </Karte>
  );
}

export default function Wissen() {
  return (
    <Seite>
      <Karte titel="Farbcode Hebebänder & Rundschlingen">
        {FARBCODES.map((f) => (
          <View key={f.farbe} style={st.zeile}>
            <View style={[st.punkt, { backgroundColor: f.hex }]} />
            <Text style={st.k}>{f.farbe}</Text>
            <Text style={st.v}>{formatLast(f.kg)}</Text>
          </View>
        ))}
        <Hinweis>Tragfähigkeit direkt angeschlagen. Zwischengrößen ohne Kennfarbe sind Sondergrößen. Maßgeblich ist das Etikett.</Hinweis>
      </Karte>

      <Karte titel="Hebebänder & Rundschlingen – Faktoren">
        {(
          [
            ['Direkt', '1,0'],
            ['Geschnürt', '0,8'],
            ['Umgelegt, parallel (bis 6°)', '2,0'],
            ['Umgelegt bis 45°', '1,4'],
            ['Umgelegt über 45°–60°', '1,0'],
            ['Zwei Bänder direkt bis 45°', '1,4'],
            ['Zwei Bänder direkt über 45°–60°', '1,0'],
            ['Zwei Bänder geschnürt bis 45°', '1,12'],
            ['Zwei Bänder geschnürt über 45°–60°', '0,8'],
          ] as const
        ).map(([a, f]) => (
          <View key={a} style={st.zeile}>
            <Text style={st.k}>{a}</Text>
            <Text style={st.v}>× {f}</Text>
          </View>
        ))}
        <Hinweis>Abgeleitet aus der DGUV-Tabelle (Tabellenwert ÷ Tragfähigkeit direkt). Auch an oberen scharfen Kanten Kantenschutz benutzen.</Hinweis>
      </Karte>

      <DurchmesserKarte
        titel="Kette Güteklasse 8"
        t={KETTE_GK8}
        hinweis="Direkt angeschlagen. Drei- und Vierstrang sowie Schnürgang: siehe Rechner. Über 200 °C verringert sich die Tragfähigkeit."
      />
      <DurchmesserKarte
        titel="Drahtseil (Litzenseil, Fasereinlage)"
        t={SEIL_N}
        hinweis="6×19 / 6×36, 1770 N/mm², verpresste Endverbindungen. Gespleißte Seile: nur 90 %."
      />

      <Karte titel="Grundregeln">
        <Text style={st.text}>• Der Neigungswinkel darf 60° nicht überschreiten.</Text>
        <Text style={st.text}>
          • Bei mehreren Strängen dürfen nur zwei als tragend angenommen werden – außer die gleichmäßige Lastverteilung ist
          sichergestellt.
        </Text>
        <Text style={st.text}>• Kantenradius immer größer als Kettenglied-, Seildurchmesser bzw. Banddicke.</Text>
        <Text style={st.text}>• Schäkel und Zubehör: Tragfähigkeit laut Kennzeichnung und Herstellerangaben.</Text>
      </Karte>

      <Karte titel="Quellen">
        {DGUV_QUELLEN.map((q) => (
          <Text key={q} style={st.text}>
            • {q}
          </Text>
        ))}
      </Karte>

      <Karte titel="Wichtiger Hinweis">
        <Text style={st.text}>
          Diese App ist ein Hilfsmittel und ersetzt weder die Kennzeichnung und Betriebsanleitung des Herstellers noch die
          Unterweisung, die Gefährdungsbeurteilung oder die Prüfung durch eine befähigte Person.
        </Text>
      </Karte>
    </Seite>
  );
}

const st = StyleSheet.create({
  zeile: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#EEF0F3', gap: 8 },
  punkt: { width: 22, height: 22, borderRadius: 11 },
  k: { flex: 1, fontSize: 15, color: farben.text },
  v: { fontSize: 15, fontWeight: '700', color: farben.text },
  spalte: { width: 76, textAlign: 'right', fontSize: 14, fontWeight: '600', color: farben.text },
  kopf: { color: farben.textLeise, fontWeight: '700', fontSize: 13 },
  text: { fontSize: 15, lineHeight: 22, color: farben.text, marginBottom: 4 },
});
