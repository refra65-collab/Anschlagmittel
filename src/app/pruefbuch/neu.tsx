import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ART_NAMEN, datumDe, datumIso, heuteIso, neueId, type Art } from '../../lib/pruefbuch';
import { speichereMittel, usePruefbuch } from '../../lib/speicher';
import { formatT, parseZahl } from '../../lib/tragfaehigkeit';
import { KETTE_RISSPRUEFUNG_HINWEIS, MAX_PRUEFFRIST_MONATE, PRUEFFRIST_HINWEIS } from '../../lib/daten';
import { Auswahl, Feld, Hinweis, Karte, Knopf, Label, Seite } from '../../ui/bausteine';
import { melden } from '../../ui/bestaetigen';

/** Neues Anschlagmittel anlegen oder – mit ?id= – ein bestehendes bearbeiten. */
export default function Erfassen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { liste } = usePruefbuch();
  const vorhanden = id ? liste.find((m) => m.id === id) : undefined;

  const [art, setArt] = useState<Art>('kette');
  const [bezeichnung, setBezeichnung] = useState('');
  const [identNr, setIdentNr] = useState('');
  const [wll, setWll] = useState('');
  const [hersteller, setHersteller] = useState('');
  const [inBetrieb, setInBetrieb] = useState(datumDe(heuteIso()));
  const [frist, setFrist] = useState('12');

  useEffect(() => {
    if (!vorhanden) return;
    setArt(vorhanden.art);
    setBezeichnung(vorhanden.bezeichnung);
    setIdentNr(vorhanden.identNr);
    setWll(formatT(vorhanden.tragfaehigkeit));
    setHersteller(vorhanden.hersteller);
    setInBetrieb(datumDe(vorhanden.inBetriebSeit));
    setFrist(String(vorhanden.prueffristMonate));
  }, [vorhanden?.id]);

  const speichern = async () => {
    const t = parseZahl(wll);
    const datum = datumIso(inBetrieb);
    const monate = parseInt(frist, 10);
    if (!bezeichnung.trim()) return melden('Angabe fehlt', 'Bitte eine Bezeichnung eingeben.');
    if (!(t > 0)) return melden('Angabe fehlt', 'Bitte die Tragfähigkeit in Tonnen eingeben.');
    if (!datum) return melden('Datum ungültig', 'Bitte das Datum als TT.MM.JJJJ eingeben.');
    if (!(monate >= 1 && monate <= MAX_PRUEFFRIST_MONATE))
      return melden('Prüffrist ungültig', `Die Prüffrist darf höchstens ${MAX_PRUEFFRIST_MONATE} Monate betragen (DGUV Regel 109-017).`);

    await speichereMittel({
      id: vorhanden?.id ?? neueId(),
      art,
      bezeichnung: bezeichnung.trim(),
      identNr: identNr.trim(),
      tragfaehigkeit: t,
      hersteller: hersteller.trim(),
      inBetriebSeit: datum,
      prueffristMonate: monate,
      pruefungen: vorhanden?.pruefungen ?? [],
    });
    router.back();
  };

  return (
    <Seite>
      <Karte>
        <Label>Art</Label>
        <Auswahl<Art>
          optionen={(Object.keys(ART_NAMEN) as Art[]).map((a) => ({ wert: a, text: ART_NAMEN[a] }))}
          wert={art}
          onWahl={setArt}
        />
        <Feld label="Bezeichnung" placeholder="z. B. 2-Strang-Kette 8 mm, 3 m" value={bezeichnung} onChangeText={setBezeichnung} />
        <Feld label="Ident-Nr. / Kennzeichen" placeholder="z. B. K-012" value={identNr} onChangeText={setIdentNr} autoCapitalize="characters" />
        <Feld label="Tragfähigkeit laut Kennzeichnung (t)" keyboardType="decimal-pad" value={wll} onChangeText={setWll} />
        <Feld label="Hersteller (optional)" value={hersteller} onChangeText={setHersteller} />
        <Feld label="In Betrieb seit" placeholder="TT.MM.JJJJ" value={inBetrieb} onChangeText={setInBetrieb} keyboardType="numbers-and-punctuation" />
        <Feld
          label="Prüffrist in Monaten"
          hinweis={PRUEFFRIST_HINWEIS}
          keyboardType="number-pad"
          value={frist}
          onChangeText={setFrist}
        />
        {art === 'kette' ? <Hinweis>{KETTE_RISSPRUEFUNG_HINWEIS}</Hinweis> : null}
      </Karte>
      <Knopf text="Speichern" onPress={speichern} />
    </Seite>
  );
}
