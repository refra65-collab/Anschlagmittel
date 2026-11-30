import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import {
  ART_NAMEN,
  STATUS_TEXT,
  datumDe,
  naechstePruefung,
  pruefStatus,
} from '../../lib/pruefbuch';
import { loescheMittel, speichereMittel, usePruefbuch } from '../../lib/speicher';
import { formatT } from '../../lib/tragfaehigkeit';
import { Karte, Knopf, Seite } from '../../ui/bausteine';
import { bestaetigen } from '../../ui/bestaetigen';
import { STATUS_FARBE } from '../../ui/status';
import { farben } from '../../ui/theme';

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { liste, geladen } = usePruefbuch();
  const m = liste.find((x) => x.id === id);

  if (!m) {
    return (
      <Seite>
        <Text style={st.leise}>{geladen ? 'Dieses Anschlagmittel gibt es nicht mehr.' : 'Lädt …'}</Text>
      </Seite>
    );
  }

  const status = pruefStatus(m);
  const pruefungen = [...m.pruefungen].sort((a, b) => b.datum.localeCompare(a.datum));

  const loeschen = async () => {
    if (await bestaetigen('Löschen?', `„${m.bezeichnung}“ und alle Prüfeinträge werden gelöscht.`, 'Löschen')) {
      await loescheMittel(m.id);
      router.back();
    }
  };

  const pruefungLoeschen = async (pid: string) => {
    if (await bestaetigen('Prüfeintrag löschen?', 'Der Eintrag wird entfernt.', 'Löschen')) {
      await speichereMittel({ ...m, pruefungen: m.pruefungen.filter((p) => p.id !== pid) });
    }
  };

  return (
    <Seite>
      <View style={[st.status, { backgroundColor: STATUS_FARBE[status] }]}>
        <Text style={st.statusText}>{STATUS_TEXT[status]}</Text>
        {status !== 'gesperrt' ? <Text style={st.statusUnter}>Nächste Prüfung: {datumDe(naechstePruefung(m))}</Text> : null}
      </View>

      <Karte titel={m.bezeichnung}>
        <Zeile k="Art" v={ART_NAMEN[m.art]} />
        <Zeile k="Ident-Nr." v={m.identNr || '–'} />
        <Zeile k="Tragfähigkeit" v={`${formatT(m.tragfaehigkeit)} t`} />
        {m.hersteller ? <Zeile k="Hersteller" v={m.hersteller} /> : null}
        <Zeile k="In Betrieb seit" v={datumDe(m.inBetriebSeit)} />
        <Zeile k="Prüffrist" v={`${m.prueffristMonate} Monate`} />
      </Karte>

      <Knopf text="Prüfung eintragen" onPress={() => router.push({ pathname: '/pruefbuch/pruefung', params: { id: m.id } })} />

      <Karte titel="Prüfungen">
        {pruefungen.length === 0 ? <Text style={st.leise}>Noch keine Prüfung eingetragen.</Text> : null}
        {pruefungen.map((p) => (
          <View key={p.id} style={st.pruefung}>
            <View style={{ flex: 1 }}>
              <Text style={st.pDatum}>
                {datumDe(p.datum)} ·{' '}
                <Text style={{ color: p.ergebnis === 'io' ? farben.ok : farben.fehler }}>
                  {p.ergebnis === 'io' ? 'in Ordnung' : 'nicht in Ordnung'}
                </Text>
              </Text>
              <Text style={st.leise}>Prüfer: {p.pruefer}</Text>
              {p.bemerkung ? <Text style={st.leise}>{p.bemerkung}</Text> : null}
            </View>
            <Text accessibilityRole="button" onPress={() => pruefungLoeschen(p.id)} style={st.entfernen}>
              Entfernen
            </Text>
          </View>
        ))}
      </Karte>

      <Knopf art="sekundaer" text="Angaben bearbeiten" onPress={() => router.push({ pathname: '/pruefbuch/neu', params: { id: m.id } })} />
      <Knopf art="gefahr" text="Anschlagmittel löschen" onPress={loeschen} />
    </Seite>
  );
}

function Zeile({ k, v }: { k: string; v: string }) {
  return (
    <View style={st.zeile}>
      <Text style={st.k}>{k}</Text>
      <Text style={st.v}>{v}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  status: { borderRadius: 12, padding: 16 },
  statusText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  statusUnter: { color: '#fff', fontSize: 14, marginTop: 2 },
  zeile: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: 12 },
  k: { color: farben.textLeise, fontSize: 15 },
  v: { color: farben.text, fontSize: 15, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  leise: { color: farben.textLeise, fontSize: 14, marginTop: 2 },
  pruefung: { flexDirection: 'row', paddingVertical: 10, borderTopWidth: 1, borderTopColor: farben.rand, gap: 12 },
  pDatum: { fontSize: 15, fontWeight: '700', color: farben.text },
  entfernen: { color: farben.fehler, fontSize: 14, paddingVertical: 4 },
});
