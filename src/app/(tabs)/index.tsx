import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FARBCODES, KETTE_GK8 } from '../../lib/daten';
import {
  ANSCHLAGART_NAMEN,
  MATERIAL_NAMEN,
  benoetigteStrangTragfaehigkeit,
  berechneTragfaehigkeit,
  formatT,
  parseZahl,
  type Anschlagart,
  type Material,
  type Straenge,
} from '../../lib/tragfaehigkeit';
import { Auswahl, Feld, Hinweis, Karte, Label, Seite } from '../../ui/bausteine';
import { farben } from '../../ui/theme';

type Modus = 'tragfaehigkeit' | 'bedarf';
const textil = (m: Material) => m === 'hebeband' || m === 'rundschlinge';

export default function Rechner() {
  const [modus, setModus] = useState<Modus>('tragfaehigkeit');
  const [material, setMaterial] = useState<Material>('kette');
  const [straenge, setStraenge] = useState<Straenge>(2);
  const [art, setArt] = useState<Anschlagart>('direkt');
  const [winkel, setWinkel] = useState('45');
  const [strangWll, setStrangWll] = useState('2');
  const [last, setLast] = useState('');

  const umgelegtMoeglich = textil(material) && straenge === 1;
  const anschlagart: Anschlagart = art === 'umgelegt' && !umgelegtMoeglich ? 'direkt' : art;
  const basis = { material, straenge, anschlagart, winkel: straenge === 1 && anschlagart !== 'umgelegt' ? 0 : parseZahl(winkel) };
  const winkelRelevant = straenge > 1 || anschlagart === 'umgelegt';

  const ergebnis =
    modus === 'tragfaehigkeit'
      ? berechneTragfaehigkeit({ ...basis, strangTragfaehigkeit: parseZahl(strangWll) })
      : benoetigteStrangTragfaehigkeit({ ...basis, last: parseZahl(last) });

  return (
    <Seite>
      <Auswahl<Modus>
        optionen={[
          { wert: 'tragfaehigkeit', text: 'Was trägt mein Gehänge?' },
          { wert: 'bedarf', text: 'Was brauche ich?' },
        ]}
        wert={modus}
        onWahl={setModus}
      />

      <Karte titel="Anschlagmittel">
        <Label>Material</Label>
        <Auswahl<Material>
          optionen={(Object.keys(MATERIAL_NAMEN) as Material[]).map((m) => ({ wert: m, text: MATERIAL_NAMEN[m] }))}
          wert={material}
          onWahl={setMaterial}
        />
        <Label>Anzahl Stränge</Label>
        <Auswahl<Straenge>
          optionen={[
            { wert: 1, text: '1' },
            { wert: 2, text: '2' },
            { wert: 3, text: '3' },
            { wert: 4, text: '4' },
          ]}
          wert={straenge}
          onWahl={setStraenge}
        />
        <Label>Anschlagart</Label>
        <Auswahl<Anschlagart>
          optionen={(Object.keys(ANSCHLAGART_NAMEN) as Anschlagart[]).map((a) => ({
            wert: a,
            text: ANSCHLAGART_NAMEN[a],
            aus: a === 'umgelegt' && !umgelegtMoeglich,
          }))}
          wert={anschlagart}
          onWahl={setArt}
        />
        {winkelRelevant ? (
          <Feld
            label="Neigungswinkel β in Grad"
            hinweis="Winkel zwischen Strang und Senkrechter (= halber Spreizwinkel). Über 60° unzulässig."
            keyboardType="decimal-pad"
            value={winkel}
            onChangeText={setWinkel}
          />
        ) : null}
      </Karte>

      {modus === 'tragfaehigkeit' ? (
        <Karte titel="Tragfähigkeit eines Strangs">
          <Feld
            label="Tragfähigkeit Einzelstrang (t)"
            hinweis="Steht auf dem Anhänger bzw. Etikett (WLL, direkt, 1 Strang)."
            keyboardType="decimal-pad"
            value={strangWll}
            onChangeText={setStrangWll}
          />
          {material === 'kette' ? (
            <>
              <Label>Schnellwahl Kette Güteklasse 8 (Nenndicke)</Label>
              <Auswahl<string>
                optionen={KETTE_GK8.map((k) => ({ wert: String(k.tonnen), text: `${k.nenndicke} mm` }))}
                wert={String(parseZahl(strangWll))}
                onWahl={setStrangWll}
              />
            </>
          ) : null}
          {textil(material) ? (
            <>
              <Label>Schnellwahl nach Farbe</Label>
              <View style={st.farben}>
                {FARBCODES.slice(0, 7).map((f) => {
                  const t = String(parseInt(f.tonnen, 10));
                  const aktiv = String(parseZahl(strangWll)) === t;
                  return (
                    <Text
                      key={f.farbe}
                      accessibilityRole="button"
                      onPress={() => setStrangWll(t)}
                      style={[st.farbe, { backgroundColor: f.hex }, aktiv && st.farbeAktiv]}
                    >
                      {f.tonnen}
                    </Text>
                  );
                })}
              </View>
            </>
          ) : null}
        </Karte>
      ) : (
        <Karte titel="Last">
          <Feld label="Gewicht der Last (t)" keyboardType="decimal-pad" value={last} onChangeText={setLast} placeholder="z. B. 5" />
        </Karte>
      )}

      <View style={[st.ergebnis, !ergebnis.ok && st.ergebnisFehler]} accessibilityLiveRegion="polite">
        {ergebnis.ok ? (
          <>
            <Text style={st.ergebnisLabel}>
              {modus === 'tragfaehigkeit' ? 'Zulässige Tragfähigkeit des Gehänges' : 'Benötigte Tragfähigkeit je Strang (mindestens)'}
            </Text>
            <Text style={st.ergebnisWert}>
              {formatT('tragfaehigkeit' in ergebnis ? ergebnis.tragfaehigkeit : ergebnis.strangTragfaehigkeit)} t
            </Text>
            <Text style={st.ergebnisFaktor}>Belastungsfaktor {formatT(ergebnis.faktor)}</Text>
          </>
        ) : (
          <Text style={st.fehlerText}>{ergebnis.fehler}</Text>
        )}
      </View>

      {straenge >= 3 ? (
        <Hinweis>
          3- und 4-Strang: Gerechnet wird so, als ob nur 3 Stränge tragen. Bei unsymmetrischer Last können weniger Stränge
          tragen – dann gilt eine geringere Tragfähigkeit.
        </Hinweis>
      ) : null}
      <Hinweis>
        Hilfsmittel nach dem vereinfachten Verfahren (Pauschalfaktoren, DGUV Information 209-021 / EN 818-4, EN 13414-1, EN
        1492). Maßgeblich sind immer die Kennzeichnung und die Angaben des Herstellers.
      </Hinweis>
    </Seite>
  );
}

const st = StyleSheet.create({
  farben: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  farbe: { color: '#fff', fontWeight: '700', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, overflow: 'hidden', minWidth: 52, textAlign: 'center' },
  farbeAktiv: { borderWidth: 3, borderColor: farben.text },
  ergebnis: { backgroundColor: farben.dunkel, borderRadius: 14, padding: 20, alignItems: 'center' },
  ergebnisFehler: { backgroundColor: '#FDECEA', borderWidth: 1, borderColor: farben.fehler },
  ergebnisLabel: { color: '#C9CED8', fontSize: 14, textAlign: 'center' },
  ergebnisWert: { color: farben.akzent, fontSize: 44, fontWeight: '800', marginVertical: 4 },
  ergebnisFaktor: { color: '#C9CED8', fontSize: 13 },
  fehlerText: { color: farben.fehler, fontSize: 16, fontWeight: '600', textAlign: 'center' },
});
