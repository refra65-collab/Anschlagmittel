import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { ABLEGEREIFE } from '../../lib/daten';
import { datumDe, datumIso, heuteIso, neueId } from '../../lib/pruefbuch';
import { speichereMittel, usePruefbuch } from '../../lib/speicher';
import { Auswahl, Feld, Hinweis, Karte, Knopf, Label, Seite } from '../../ui/bausteine';
import { melden } from '../../ui/bestaetigen';

export default function PruefungEintragen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { liste } = usePruefbuch();
  const m = liste.find((x) => x.id === id);

  const [datum, setDatum] = useState(datumDe(heuteIso()));
  const [pruefer, setPruefer] = useState('');
  const [ergebnis, setErgebnis] = useState<'io' | 'nio'>('io');
  const [bemerkung, setBemerkung] = useState('');

  if (!m) return <Seite><Text>Lädt …</Text></Seite>;

  const kriterien = m.art !== 'sonstiges' ? ABLEGEREIFE[m.art].punkte : [];

  const speichern = async () => {
    const iso = datumIso(datum);
    if (!iso) return melden('Datum ungültig', 'Bitte das Datum als TT.MM.JJJJ eingeben.');
    if (iso > heuteIso()) return melden('Datum ungültig', 'Das Prüfdatum darf nicht in der Zukunft liegen.');
    if (!pruefer.trim()) return melden('Angabe fehlt', 'Bitte den Namen der befähigten Person eingeben.');
    await speichereMittel({
      ...m,
      pruefungen: [...m.pruefungen, { id: neueId(), datum: iso, pruefer: pruefer.trim(), ergebnis, bemerkung: bemerkung.trim() }],
    });
    router.back();
  };

  return (
    <Seite>
      <Karte titel={m.bezeichnung}>
        <Feld label="Prüfdatum" placeholder="TT.MM.JJJJ" value={datum} onChangeText={setDatum} keyboardType="numbers-and-punctuation" />
        <Feld label="Prüfer (befähigte Person)" value={pruefer} onChangeText={setPruefer} />
        <Label>Ergebnis</Label>
        <Auswahl<'io' | 'nio'>
          optionen={[
            { wert: 'io', text: 'In Ordnung' },
            { wert: 'nio', text: 'Nicht in Ordnung – ablegen' },
          ]}
          wert={ergebnis}
          onWahl={setErgebnis}
        />
        <Feld label="Bemerkung (optional)" value={bemerkung} onChangeText={setBemerkung} multiline style={{ minHeight: 80, textAlignVertical: 'top' }} />
      </Karte>

      {kriterien.length ? (
        <Karte titel="Ablegereife – worauf achten?">
          {kriterien.map((k) => (
            <Text key={k} style={{ fontSize: 15, lineHeight: 22 }}>• {k}</Text>
          ))}
        </Karte>
      ) : null}

      <Knopf text="Prüfung speichern" onPress={speichern} />
      <Hinweis>Die App dokumentiert die Prüfung. Prüfen darf nur eine befähigte Person.</Hinweis>
    </Seite>
  );
}
