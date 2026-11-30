import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DURCHMESSER_TABELLEN, FARBCODES, type TabellenId } from '../../lib/tabellen';
import {
  ANSCHLAGART_NAMEN,
  MATERIAL_NAMEN,
  benoetigteTextilTragfaehigkeit,
  formatLast,
  istTextil,
  kleinsteNenndicke,
  parseZahl,
  tragfaehigkeitTabelle,
  tragfaehigkeitTextil,
  type Anschlagart,
  type Material,
  type Straenge,
} from '../../lib/tragfaehigkeit';
import { Auswahl, Feld, Hinweis, Karte, Label, Seite } from '../../ui/bausteine';
import { farben } from '../../ui/theme';

type Modus = 'tragfaehigkeit' | 'bedarf';

export default function Rechner() {
  const [modus, setModus] = useState<Modus>('tragfaehigkeit');
  const [material, setMaterial] = useState<Material>('kette');
  const [guete, setGuete] = useState<'gk8' | 'gk10'>('gk8');
  const [straenge, setStraenge] = useState<Straenge>(2);
  const [art, setArt] = useState<Anschlagart>('direkt');
  const [winkel, setWinkel] = useState('45');
  const [gleichmaessig, setGleichmaessig] = useState(false);
  const [nenndicke, setNenndicke] = useState(8);
  const [etikettT, setEtikettT] = useState('2');
  const [lastT, setLastT] = useState('');

  const textil = istTextil(material);
  const tabelle: TabellenId | undefined = material === 'kette' ? guete : material === 'drahtseil' ? 'seil' : undefined;
  const dicken = tabelle ? Object.keys(DURCHMESSER_TABELLEN[tabelle].direkt).map(Number) : [];
  const dicke = dicken.includes(nenndicke) ? nenndicke : dicken.find((d) => d >= nenndicke) ?? dicken[0];

  const waehleMaterial = (m: Material) => {
    setMaterial(m);
    if (istTextil(m) && straenge > 2) setStraenge(2);
    if (!istTextil(m) && art === 'umgelegt') setArt('direkt');
  };
  const waehleStraenge = (s: Straenge) => {
    setStraenge(s);
    if (s > 2 && art === 'geschnuert') setArt('direkt');
    if (s > 1 && art === 'umgelegt') setArt('direkt');
  };

  const winkelNoetig = straenge > 1 || art === 'umgelegt';
  const basis = {
    material,
    straenge,
    anschlagart: art,
    winkel: winkelNoetig ? parseZahl(winkel) : 0,
    gleichmaessig,
    tabelle,
  };

  let titel = '';
  let wert = '';
  let unter = '';
  let fehler = '';
  let nurZwei = false;
  if (modus === 'tragfaehigkeit') {
    const r = textil
      ? tragfaehigkeitTextil({ ...basis, etikettKg: parseZahl(etikettT) * 1000 })
      : tragfaehigkeitTabelle({ ...basis, nenndicke: dicke });
    titel = 'Zulässige Tragfähigkeit des Gehänges';
    if (r.ok) {
      wert = formatLast(r.kg);
      nurZwei = r.nurZweiTragend;
      unter = textil ? `Faktor ${String('faktor' in r ? r.faktor : '').replace('.', ',')} laut DGUV-Tabelle` : `Wert aus DGUV-Tabelle, Nenndicke ${dicke} mm`;
    } else fehler = r.fehler;
  } else if (textil) {
    const r = benoetigteTextilTragfaehigkeit({ ...basis, lastKg: parseZahl(lastT) * 1000 });
    titel = 'Benötigte Tragfähigkeit je Band (laut Etikett, mindestens)';
    if (r.ok) {
      wert = formatLast(r.kg);
      const farbe = FARBCODES.find((f) => f.kg >= r.kg);
      unter = farbe ? `z. B. ${farbe.farbe} (${formatLast(farbe.kg)})` : 'Größer als die Farbcode-Tabelle – Sondergröße';
    } else fehler = r.fehler;
  } else {
    const r = kleinsteNenndicke({ ...basis, lastKg: parseZahl(lastT) * 1000 });
    titel = 'Kleinste ausreichende Nenndicke';
    if (r.ok) {
      wert = `${r.nenndicke} mm`;
      nurZwei = r.nurZweiTragend;
      unter = `trägt ${formatLast(r.kg)} laut DGUV-Tabelle`;
    } else fehler = r.fehler;
  }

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
          onWahl={waehleMaterial}
        />
        {material === 'kette' ? (
          <>
            <Label>Güteklasse</Label>
            <Auswahl<'gk8' | 'gk10'>
              optionen={[
                { wert: 'gk8', text: 'GK 8' },
                { wert: 'gk10', text: 'GK 10' },
              ]}
              wert={guete}
              onWahl={setGuete}
            />
          </>
        ) : null}
        {material === 'drahtseil' ? (
          <Hinweis>
            Tabelle: Litzenseil mit Fasereinlage, 6×19 / 6×36, 1770 N/mm², verpresste Endverbindungen. Gespleißte Seile haben nur
            90 % dieser Werte.
          </Hinweis>
        ) : null}
        <View style={{ height: material === 'drahtseil' ? 12 : 0 }} />
        <Label>Anzahl Stränge</Label>
        <Auswahl<Straenge>
          optionen={([1, 2, 3, 4] as Straenge[]).map((n) => ({ wert: n, text: String(n), aus: textil && n > 2 }))}
          wert={straenge}
          onWahl={waehleStraenge}
        />
        <Label>Anschlagart</Label>
        <Auswahl<Anschlagart>
          optionen={(Object.keys(ANSCHLAGART_NAMEN) as Anschlagart[]).map((a) => ({
            wert: a,
            text: ANSCHLAGART_NAMEN[a],
            aus: (a === 'umgelegt' && (!textil || straenge !== 1)) || (a === 'geschnuert' && straenge > 2),
          }))}
          wert={art}
          onWahl={setArt}
        />
        {winkelNoetig ? (
          <Feld
            label="Neigungswinkel β in Grad"
            hinweis="Winkel zwischen Strang und Senkrechter. Größer als 60° darf er nicht sein."
            keyboardType="decimal-pad"
            value={winkel}
            onChangeText={setWinkel}
          />
        ) : null}
        {straenge > 2 ? (
          <>
            <Label>Lastverteilung</Label>
            <Auswahl<string>
              optionen={[
                { wert: 'nein', text: 'Nur 2 Stränge tragend' },
                { wert: 'ja', text: 'Gleichmäßig sichergestellt' },
              ]}
              wert={gleichmaessig ? 'ja' : 'nein'}
              onWahl={(w) => setGleichmaessig(w === 'ja')}
            />
            <Hinweis>
              DGUV: Beim Anschlagen mit mehreren Strängen dürfen nur zwei Stränge als tragend angenommen werden – außer es ist
              sichergestellt, dass sich die Last gleichmäßig auch auf weitere Stränge verteilt (z. B. Ausgleichswippe, Nachweis
              durch Messung oder Berechnung).
            </Hinweis>
          </>
        ) : null}
      </Karte>

      {modus === 'tragfaehigkeit' ? (
        textil ? (
          <Karte titel="Tragfähigkeit laut Etikett">
            <Feld label="Tragfähigkeit direkt (t)" keyboardType="decimal-pad" value={etikettT} onChangeText={setEtikettT} />
            <Label>Schnellwahl nach Farbe</Label>
            <View style={st.farben}>
              {FARBCODES.map((f) => {
                const t = String(f.kg / 1000);
                const aktiv = String(parseZahl(etikettT)) === t;
                return (
                  <Text
                    key={f.farbe}
                    accessibilityRole="button"
                    accessibilityLabel={`${f.farbe}, ${t} Tonnen`}
                    onPress={() => setEtikettT(t)}
                    style={[st.farbe, { backgroundColor: f.hex }, aktiv && st.farbeAktiv]}
                  >
                    {t} t
                  </Text>
                );
              })}
            </View>
          </Karte>
        ) : (
          <Karte titel="Nenndicke (mm)">
            <Auswahl<number> optionen={dicken.map((d) => ({ wert: d, text: `${d}` }))} wert={dicke} onWahl={setNenndicke} />
          </Karte>
        )
      ) : (
        <Karte titel="Last">
          <Feld label="Gewicht der Last (t)" keyboardType="decimal-pad" value={lastT} onChangeText={setLastT} placeholder="z. B. 5" />
          <Hinweis>Eigengewicht von Lastaufnahmemitteln mit einrechnen.</Hinweis>
        </Karte>
      )}

      <View style={[st.ergebnis, !!fehler && st.ergebnisFehler]} accessibilityLiveRegion="polite">
        {fehler ? (
          <Text style={st.fehlerText}>{fehler}</Text>
        ) : (
          <>
            <Text style={st.ergebnisLabel}>{titel}</Text>
            <Text style={st.ergebnisWert}>{wert}</Text>
            <Text style={st.ergebnisFaktor}>{unter}</Text>
            {nurZwei ? <Text style={st.ergebnisFaktor}>Gerechnet mit nur 2 tragenden Strängen</Text> : null}
          </>
        )}
      </View>

      {art === 'geschnuert' && material === 'hebeband' ? (
        <Hinweis>Schlaufenhebebänder: Schnürgang nur mit verstärkter Schlaufe; Öffnungswinkel der Schlaufe höchstens 20°.</Hinweis>
      ) : null}
      <Hinweis>
        Werte nach DGUV Information 209-021 (Ausgabe 08/2021). Anschlagmittel niemals um scharfe Kanten legen. Maßgeblich sind
        immer die Kennzeichnung und die Angaben des Herstellers.
      </Hinweis>
    </Seite>
  );
}

const st = StyleSheet.create({
  farben: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  farbe: { color: '#fff', fontWeight: '700', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, overflow: 'hidden', minWidth: 56, textAlign: 'center' },
  farbeAktiv: { borderWidth: 3, borderColor: farben.text },
  ergebnis: { backgroundColor: farben.dunkel, borderRadius: 14, padding: 20, alignItems: 'center' },
  ergebnisFehler: { backgroundColor: '#FDECEA', borderWidth: 1, borderColor: farben.fehler },
  ergebnisLabel: { color: '#C9CED8', fontSize: 14, textAlign: 'center' },
  ergebnisWert: { color: farben.akzent, fontSize: 44, fontWeight: '800', marginVertical: 4 },
  ergebnisFaktor: { color: '#C9CED8', fontSize: 13, textAlign: 'center' },
  fehlerText: { color: farben.fehler, fontSize: 16, fontWeight: '600', textAlign: 'center' },
});
