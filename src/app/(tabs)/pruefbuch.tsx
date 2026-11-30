import { Link, router } from 'expo-router';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { teilePruefbuchPdf } from '../../lib/pdf';
import { ART_NAMEN, STATUS_TEXT, datumDe, naechstePruefung, pruefStatus, type Status } from '../../lib/pruefbuch';
import { usePruefbuch } from '../../lib/speicher';
import { formatT } from '../../lib/tragfaehigkeit';
import { Hinweis, Knopf, Seite } from '../../ui/bausteine';
import { STATUS_FARBE } from '../../ui/status';
import { farben, radius } from '../../ui/theme';

const reihenfolge: Record<Status, number> = { gesperrt: 0, ueberfaellig: 1, bald: 2, ok: 3 };

export default function Pruefbuch() {
  const { liste, geladen } = usePruefbuch();
  const sortiert = [...liste].sort(
    (a, b) => reihenfolge[pruefStatus(a)] - reihenfolge[pruefStatus(b)] || naechstePruefung(a).localeCompare(naechstePruefung(b)),
  );
  const faellig = liste.filter((m) => pruefStatus(m) !== 'ok').length;

  const exportieren = async () => {
    try {
      await teilePruefbuchPdf(sortiert);
    } catch (e) {
      const text = 'Der Prüfnachweis konnte nicht erstellt werden.';
      Platform.OS === 'web' ? console.warn(text, e) : Alert.alert('Fehler', text);
    }
  };

  return (
    <Seite>
      <View style={st.kopf}>
        <Text style={st.zahl}>{liste.length}</Text>
        <Text style={st.kopfText}>Anschlagmittel{faellig ? ` · ${faellig} brauchen Aufmerksamkeit` : ''}</Text>
      </View>

      <Knopf text="+ Anschlagmittel erfassen" onPress={() => router.push('/pruefbuch/neu')} />

      {geladen && liste.length === 0 ? (
        <Text style={st.leer}>
          Noch nichts erfasst. Lege deine Ketten, Seile, Bänder und Schäkel an – die App erinnert dich an die nächste Prüfung.
        </Text>
      ) : null}

      {sortiert.map((m) => {
        const status = pruefStatus(m);
        return (
          <Link key={m.id} href={{ pathname: '/pruefbuch/[id]', params: { id: m.id } }} asChild>
            <Pressable style={st.zeile} accessibilityRole="link">
              <View style={[st.balken, { backgroundColor: STATUS_FARBE[status] }]} />
              <View style={{ flex: 1 }}>
                <Text style={st.titel}>{m.bezeichnung}</Text>
                <Text style={st.unter}>
                  {ART_NAMEN[m.art]} · {m.identNr} · {formatT(m.tragfaehigkeit)} t
                </Text>
                <Text style={[st.status, { color: STATUS_FARBE[status] }]}>
                  {STATUS_TEXT[status]}
                  {status !== 'gesperrt' ? ` · fällig ${datumDe(naechstePruefung(m))}` : ''}
                </Text>
              </View>
            </Pressable>
          </Link>
        );
      })}

      {liste.length ? <Knopf art="sekundaer" text="Prüfnachweis als PDF" onPress={exportieren} /> : null}
      <Hinweis>Die Daten bleiben nur auf diesem Gerät gespeichert. Exportiere regelmäßig den Prüfnachweis als PDF.</Hinweis>
    </Seite>
  );
}

const st = StyleSheet.create({
  kopf: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  zahl: { fontSize: 34, fontWeight: '800', color: farben.text },
  kopfText: { fontSize: 15, color: farben.textLeise, flexShrink: 1 },
  leer: { fontSize: 15, color: farben.textLeise, lineHeight: 21, textAlign: 'center', paddingVertical: 24 },
  zeile: { flexDirection: 'row', backgroundColor: farben.karte, borderRadius: radius, borderWidth: 1, borderColor: farben.rand, overflow: 'hidden' },
  balken: { width: 6 },
  titel: { fontSize: 16, fontWeight: '700', color: farben.text, paddingTop: 12, paddingHorizontal: 12 },
  unter: { fontSize: 14, color: farben.textLeise, paddingHorizontal: 12, marginTop: 2 },
  status: { fontSize: 14, fontWeight: '600', paddingHorizontal: 12, paddingBottom: 12, marginTop: 4 },
});
