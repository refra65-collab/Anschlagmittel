/**
 * Nachschlagewerte. ALLE WERTE VOR VERÖFFENTLICHUNG FACHLICH GEGEN DIE NORM PRÜFEN.
 */
import type { Art } from './pruefbuch';

/** Farbcode Hebebänder (EN 1492-1) und Rundschlingen (EN 1492-2): Tragfähigkeit direkt, Einzelstrang. */
export const FARBCODES: { farbe: string; hex: string; tonnen: string }[] = [
  { farbe: 'Violett', hex: '#7B3FA0', tonnen: '1 t' },
  { farbe: 'Grün', hex: '#2E8B3E', tonnen: '2 t' },
  { farbe: 'Gelb', hex: '#F2C200', tonnen: '3 t' },
  { farbe: 'Grau', hex: '#8A8A8A', tonnen: '4 t' },
  { farbe: 'Rot', hex: '#D0312D', tonnen: '5 t' },
  { farbe: 'Braun', hex: '#7A4A21', tonnen: '6 t' },
  { farbe: 'Blau', hex: '#1F5FBF', tonnen: '8 t' },
  { farbe: 'Orange', hex: '#F07A1A', tonnen: '10 t und mehr' },
];

/** Rundstahlketten Güteklasse 8 (EN 818-2), Tragfähigkeit Einzelstrang direkt. */
export const KETTE_GK8: { nenndicke: number; tonnen: number }[] = [
  { nenndicke: 6, tonnen: 1.12 },
  { nenndicke: 7, tonnen: 1.5 },
  { nenndicke: 8, tonnen: 2.0 },
  { nenndicke: 10, tonnen: 3.15 },
  { nenndicke: 13, tonnen: 5.3 },
  { nenndicke: 16, tonnen: 8.0 },
  { nenndicke: 18, tonnen: 10.0 },
  { nenndicke: 19, tonnen: 11.2 },
  { nenndicke: 20, tonnen: 12.5 },
  { nenndicke: 22, tonnen: 15.0 },
  { nenndicke: 23, tonnen: 16.0 },
  { nenndicke: 26, tonnen: 21.2 },
  { nenndicke: 28, tonnen: 25.0 },
  { nenndicke: 32, tonnen: 31.5 },
];

/** Schäkel: Abminderung bei seitlicher Belastung (übliche Herstellerangabe – Herstellerdatenblatt beachten). */
export const SCHAEKEL_SEITENLAST: { winkel: string; prozent: number }[] = [
  { winkel: '0° (in Bolzenachse senkrecht)', prozent: 100 },
  { winkel: '45°', prozent: 70 },
  { winkel: '90°', prozent: 50 },
];

/** Ablegereife-Kriterien (Kurzfassung in eigenen Worten, orientiert an DGUV Regel 109-017). */
export const ABLEGEREIFE: Record<Exclude<Art, 'sonstiges'>, string[]> = {
  kette: [
    'Kennzeichnung fehlt oder ist unleserlich',
    'Bruch eines Kettenglieds',
    'Bleibende Verformung, Verdrehung oder Knoten',
    'Längung eines Kettenglieds oder des Strangs um mehr als 5 %',
    'Abnahme der Glieddicke an einer Stelle um mehr als 10 % der Nenndicke',
    'Risse, Kerben oder Riefen',
    'Starke Korrosion (Narbenbildung)',
    'Hitzeschäden (z. B. Anlauffarben)',
    'Haken aufgebogen (Maulöffnung > 10 % größer) oder Sicherungsfalle defekt',
  ],
  drahtseil: [
    'Kennzeichnung fehlt oder ist unleserlich',
    'Zu viele Drahtbrüche (Grenzwerte laut Norm/Hersteller) oder Litzenbruch',
    'Knick, Klanke, Quetschung oder Korbbildung',
    'Abnahme des Seildurchmessers um 10 % oder mehr',
    'Starke Korrosion oder Hitzeschäden',
    'Beschädigte Endverbindung (Pressklemme, Spleiß) oder Kausche',
  ],
  hebeband: [
    'Etikett fehlt oder ist unleserlich',
    'Schnitte, Risse oder Einkerbungen, besonders an den Kanten',
    'Beschädigte tragende Nähte',
    'Schäden durch Hitze, Reibung oder Chemikalien (Verhärtung, Verfärbung)',
    'Beschädigte oder verformte Endbeschläge',
    'Knoten im Band',
  ],
  rundschlinge: [
    'Etikett fehlt oder ist unleserlich',
    'Mantel beschädigt, sodass der Kern (Garn) sichtbar ist',
    'Kern beschädigt oder ungleichmäßig verteilt (beim Abtasten spürbar)',
    'Schäden durch Hitze, Reibung oder Chemikalien',
    'Beschädigte Naht',
  ],
  schaekel: [
    'Kennzeichnung (Tragfähigkeit, Güte) fehlt oder ist unleserlich',
    'Bügel verformt oder aufgeweitet',
    'Bolzen verbogen, Gewinde beschädigt oder falscher Bolzen',
    'Risse, Kerben oder starke Korrosion',
    'Verschleiß an Bügel oder Bolzen von mehr als 10 %',
  ],
};
