/**
 * Ablegereife- und Prüfkriterien, Wortlaut (gekürzt nur um Verweise) aus:
 * - DGUV Regel 109-017 (12/2020), Abschnitt 8.4 „Prüfumfang“
 * - DGUV Information 209-021 (08/2021), Rückseiten der Belastungstabellen
 */

export type PruefKategorie = 'kette' | 'drahtseil' | 'hebeband' | 'rundschlinge' | 'schaekel' | 'lasthaken';

export const KATEGORIE_NAMEN: Record<PruefKategorie, string> = {
  kette: 'Kette',
  drahtseil: 'Drahtseil',
  hebeband: 'Hebeband',
  rundschlinge: 'Rundschlinge',
  schaekel: 'Schäkel',
  lasthaken: 'Lasthaken',
};

/** Allgemeine Mängel bei der Sichtprüfung, DGUV Regel 109-017, 8.4 */
const ALLGEMEIN = [
  'Fehlende, beschädigte oder nicht lesbare Kennzeichnung',
  'Brüche, Verformungen oder Anrisse',
  'Beschädigungen, starker Verschleiß',
  'Korrosionsschäden',
  'Fehlen von Bauteilen/Komponenten',
  'Funktionsstörungen an Sicherheitseinrichtungen',
];

const TEXTIL = [
  'Fehlende, beschädigte oder nicht lesbare Kennzeichnung',
  'Garnbrüche, Abrieb an der Oberfläche und andere mechanische Schädigungen gemäß den Angaben des Herstellers',
  'Quer- oder Längsschnitte, Schnitte oder Scheuerstellen an den Webkanten, Schnitte durch Nähstiche oder Schlaufen',
  'Schäden infolge der Einwirkung aggressiver Stoffe',
  'Schäden infolge von Wärme, z. B. durch innere oder äußere Reibung, Wärmestrahlung',
  'Beschädigung der tragenden Nähte',
];

export const ABLEGEREIFE: Record<PruefKategorie, { punkte: string[]; quelle: string }> = {
  kette: {
    punkte: [
      'Fehlende, beschädigte oder nicht lesbare Kennzeichnung',
      'Verformung oder Bruch eines Kettenglieds',
      'Mechanische Schäden (z. B. Anrisse, Kerben) oder die Tragfähigkeit beeinträchtigende Korrosionsnarben',
      'Schäden durch Temperatureinflüsse (z. B. Verfärbungen)',
      'Abnahme der gemittelten Glieddicke an irgendeiner Stelle um mehr als 10 % der Nenndicke (Mittelwert aus zwei rechtwinklig zueinander gemessenen Durchmessern)',
      'Innere Längung der ganzen Kette oder eines Einzelglieds von 5 % oder mehr',
      'Längung des äußeren Nennmaßes (äußere Gliedlänge) um mehr als 3 %',
    ],
    quelle: 'DGUV Regel 109-017, 8.4 Nr. 4; DGUV Information 209-021 (Ablegereife Rundstahlketten)',
  },
  drahtseil: {
    punkte: [
      'Fehlende, beschädigte oder nicht lesbare Kennzeichnung',
      'Knicke und Kinken (Klanken)',
      'Bruch einer Litze',
      'Lockerung der äußeren Lage in der freien Länge',
      'Quetschungen in der freien Länge',
      'Quetschungen im Auflagebereich der Öse mit mehr als 4 Drahtbrüchen (Litzenseil) bzw. mehr als 10 Drahtbrüchen (Kabelschlagseil)',
      'Korrosion',
      'Beschädigungen oder starker Verschleiß der Seil- oder Seilendverbindung',
      'Drahtbrüche in großer Zahl – Litzenseil: 6 sichtbare Drahtbrüche auf 6 × d oder 14 auf 30 × d',
      'Drahtbrüche in großer Zahl – Kabelschlagseil: 10 auf 3 × d, 15 auf 6 × d oder 40 auf 30 × d',
    ],
    quelle: 'DGUV Regel 109-017, 8.4 Nr. 1 mit Tabellen 1 und 2 (d = Seildurchmesser). Die Zahlen sind äußerste Grenzwerte.',
  },
  hebeband: {
    punkte: TEXTIL,
    quelle: 'DGUV Regel 109-017, 8.4 Nr. 3. Ausführlich: DGUV Information 209-061.',
  },
  rundschlinge: {
    punkte: [...TEXTIL, 'Beschädigung der Ummantelung oder ihrer Vernähung'],
    quelle: 'DGUV Regel 109-017, 8.4 Nr. 3. Ausführlich: DGUV Information 209-061.',
  },
  schaekel: {
    punkte: ALLGEMEIN,
    quelle: 'DGUV Regel 109-017, 8.4 (allgemeine Mängel). Für Schäkel nennt die Regel keine eigenen Grenzwerte – Herstellerangaben beachten.',
  },
  lasthaken: {
    punkte: [
      'Mängel, Risse und Korrosion',
      'Bleibende Verformung des Hakenkörpers, z. B. Aufweitung des Hakenmauls um mehr als 10 % oder Verdrehung',
      'Verschleiß des Hakenkörpers: Verschleißtiefe an der tiefsten Stelle des Hakengrundes größer als 5 % des Nennmaßes der Steghöhe',
      'Scharfe Riefen und Kanten oder andere Oberflächenfehler an Verschleißflächen',
      'Mängel an der Verdrehsicherung der Mutter',
      'Fehlfunktion, Verschleiß der Hakenmaulsicherung',
    ],
    quelle: 'DGUV Regel 109-017, 8.4 Nr. 5',
  },
};

/** Prüffristen, DGUV Regel 109-017, 8.2 */
export const MAX_PRUEFFRIST_MONATE = 12;
export const PRUEFFRIST_HINWEIS =
  'DGUV Regel 109-017, 8.2: Prüfung durch eine zur Prüfung befähigte Person in Abständen von längstens einem Jahr; je nach Einsatzbedingungen kürzer.';
export const KETTE_RISSPRUEFUNG_HINWEIS =
  'Zusätzlich für Anschlagketten: zerstörungsfreie Prüfung auf Rissfreiheit in Abständen von längstens drei Jahren (bei Hafenarbeit: ein Jahr).';
