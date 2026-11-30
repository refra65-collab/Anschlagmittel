/**
 * Offizielle Belastungstabellen, Werte in kg, übernommen aus
 * DGUV Information 209-021 „Belastungstabellen für Anschlagmittel“, Ausgabe August 2021.
 *
 * Spalten „direkt“:     [Einzelstrang, 2 Stränge 0–45°, 2 Stränge 45–60°, 3/4 Stränge 0–45°, 3/4 Stränge 45–60°]
 * Spalten „geschnürt“:  [Einzelstrang, 2 Stränge 0–45°, 2 Stränge 45–60°]
 *
 * NICHT VERÄNDERN, ohne gegen das Originaldokument zu prüfen.
 */

export type DirektZeile = readonly [number, number, number, number, number];
export type SchnuerZeile = readonly [number, number, number];

export interface DurchmesserTabelle {
  id: string;
  name: string;
  quelle: string;
  /** Nenndicke bzw. Nenndurchmesser in mm → Werte in kg */
  direkt: Readonly<Record<number, DirektZeile>>;
  geschnuert: Readonly<Record<number, SchnuerZeile>>;
}

const QUELLE = 'DGUV Information 209-021 (08/2021)';

export const KETTE_GK8: DurchmesserTabelle = {
  id: 'gk8',
  name: 'Kette Güteklasse 8',
  quelle: `${QUELLE}, Rundstahlketten Güteklasse 8 (in Anlehnung an DIN EN 818-4)`,
  direkt: {
    4: [500, 710, 500, 1060, 750],
    6: [1120, 1600, 1120, 2360, 1700],
    8: [2000, 2800, 2000, 4250, 3000],
    10: [3150, 4250, 3150, 6700, 4750],
    13: [5300, 7500, 5300, 11200, 8000],
    16: [8000, 11200, 8000, 17000, 11800],
    18: [10000, 14000, 10000, 21200, 15000],
    20: [12500, 17000, 12500, 26500, 19000],
    22: [15000, 21200, 15000, 31500, 22400],
    26: [21200, 30000, 21200, 45000, 31500],
    28: [25000, 33500, 25000, 50000, 37500],
    32: [31500, 45000, 31500, 67000, 47500],
    36: [40000, 56000, 40000, 85000, 60000],
    40: [50000, 71000, 50000, 106000, 75000],
    45: [63000, 90000, 63000, 132000, 95000],
  },
  geschnuert: {
    4: [400, 560, 400],
    6: [890, 1250, 890],
    8: [1600, 2240, 1600],
    10: [2520, 3520, 2520],
    13: [4240, 5930, 4240],
    16: [6400, 8960, 6400],
    18: [8000, 11200, 8000],
    20: [10000, 14000, 10000],
    22: [12000, 16800, 12000],
    26: [16960, 23740, 16960],
    28: [20000, 28000, 20000],
    32: [25200, 35280, 25200],
    36: [32000, 44800, 32000],
    40: [40000, 56000, 40000],
    45: [50400, 70560, 50400],
  },
};

export const KETTE_GK10: DurchmesserTabelle = {
  id: 'gk10',
  name: 'Kette Güteklasse 10',
  quelle: `${QUELLE}, Rundstahlketten Güteklasse 10 (in Anlehnung an DIN 21061 Entwurf 2020-02)`,
  direkt: {
    4: [630, 880, 630, 1320, 940],
    5: [1000, 1400, 1000, 2100, 1500],
    6: [1400, 1960, 1400, 2940, 2100],
    7: [1900, 2660, 1900, 3990, 2850],
    8: [2500, 3500, 2500, 5250, 3750],
    10: [4000, 5600, 4000, 8400, 6000],
    13: [6700, 9380, 6700, 14070, 10050],
    16: [10000, 14000, 10000, 21000, 15000],
    18: [12500, 17500, 12500, 26250, 18750],
    19: [14000, 19600, 14000, 29400, 21000],
    20: [16000, 22400, 16000, 33600, 24000],
    22: [19000, 26600, 19000, 39900, 28500],
    23: [20000, 28000, 20000, 42000, 30000],
    26: [26500, 37100, 26500, 55650, 39750],
  },
  geschnuert: {
    4: [500, 700, 500],
    5: [800, 1120, 800],
    6: [1120, 1560, 1120],
    7: [1520, 2120, 1520],
    8: [2000, 2800, 2000],
    10: [3200, 4480, 3200],
    13: [5360, 7500, 5360],
    16: [8000, 11200, 8000],
    18: [10000, 14000, 10000],
    19: [11200, 15680, 11200],
    20: [12800, 17920, 12800],
    22: [15200, 21280, 15200],
    23: [16000, 22400, 16000],
    26: [21200, 29680, 21200],
  },
};

export const SEIL_N: DurchmesserTabelle = {
  id: 'seil',
  name: 'Drahtseil (Litzenseil, Fasereinlage)',
  quelle: `${QUELLE}, Anschlagseile Litzenseile Normalausführung, Fasereinlage, Seilklassen 6×19 und 6×36, 1770 N/mm², verpresste Endverbindungen (in Anlehnung an DIN EN 13414-1)`,
  direkt: {
    8: [700, 950, 700, 1500, 1050],
    10: [1050, 1500, 1050, 2250, 1600],
    12: [1550, 2120, 1550, 3300, 2300],
    14: [2120, 3000, 2120, 4350, 3150],
    16: [2700, 3850, 2700, 5650, 4200],
    18: [3400, 4800, 3400, 7200, 5200],
    20: [4350, 6000, 4350, 9000, 6500],
    22: [5200, 7200, 5200, 11000, 7800],
    24: [6300, 8800, 6300, 13500, 9400],
    26: [7200, 10000, 7200, 15000, 11000],
    28: [8400, 11800, 8400, 18000, 12500],
    32: [11000, 15000, 11000, 23500, 16500],
    36: [14000, 19000, 14000, 29000, 21000],
    40: [17000, 23500, 17000, 36000, 26000],
    44: [21000, 29000, 21000, 44000, 31500],
    48: [25000, 35000, 25000, 52000, 37000],
    52: [29000, 40000, 29000, 62000, 44000],
    56: [33500, 47000, 33500, 71000, 50000],
    60: [39000, 54000, 39000, 81000, 58000],
  },
  geschnuert: {
    8: [560, 760, 560],
    10: [840, 1200, 840],
    12: [1240, 1690, 1240],
    14: [1690, 2400, 1690],
    16: [2160, 3080, 2160],
    18: [2720, 3840, 2720],
    20: [3480, 4800, 3480],
    22: [4160, 5760, 4160],
    24: [5040, 7040, 5040],
    26: [5760, 8000, 5760],
    28: [6720, 9440, 6720],
    32: [8800, 12000, 8800],
    36: [11200, 15200, 11200],
    40: [13600, 18800, 13600],
    44: [16800, 23200, 16800],
    48: [20000, 28000, 20000],
    52: [23200, 32000, 23200],
    56: [26800, 37600, 26800],
    60: [31200, 43200, 31200],
  },
};

export const DURCHMESSER_TABELLEN = { gk8: KETTE_GK8, gk10: KETTE_GK10, seil: SEIL_N } as const;
export type TabellenId = keyof typeof DURCHMESSER_TABELLEN;

/**
 * Hebebänder und Rundschlingen aus Chemiefasern (DGUV Information 209-021, in Anlehnung an DIN EN 1492-1/-2).
 * Die Tabellenwerte sind exakt Tragfähigkeit (direkt) × folgender Faktor:
 */
export const TEXTIL_FAKTOR = {
  direkt: 1.0,
  geschnuert: 0.8,
  /** umgelegt, parallel (0°, Abweichungen durch Handhabungstoleranzen bis 6° zulässig) */
  umgelegtParallel: 2.0,
  umgelegtBis45: 1.4,
  umgelegt45bis60: 1.0,
  zweiDirektBis45: 1.4,
  zweiDirekt45bis60: 1.0,
  zweiGeschnuertBis45: 1.12,
  zweiGeschnuert45bis60: 0.8,
} as const;

export const TEXTIL_PARALLEL_TOLERANZ = 6;

/** Farbcode (Tragfähigkeit direkt) nach DGUV Information 209-021. Zwischengrößen ohne Farbe sind Sondergrößen. */
export const FARBCODES: { farbe: string; hex: string; kg: number }[] = [
  { farbe: 'Violett', hex: '#7B3FA0', kg: 1000 },
  { farbe: 'Grün', hex: '#2E8B3E', kg: 2000 },
  { farbe: 'Gelb', hex: '#F2C200', kg: 3000 },
  { farbe: 'Grau', hex: '#8A8A8A', kg: 4000 },
  { farbe: 'Rot', hex: '#D0312D', kg: 5000 },
  { farbe: 'Braun', hex: '#7A4A21', kg: 6000 },
  { farbe: 'Blau', hex: '#1F5FBF', kg: 8000 },
  { farbe: 'Orange', hex: '#F07A1A', kg: 10000 },
];

export const DGUV_QUELLEN = [
  'DGUV Information 209-021 „Belastungstabellen für Anschlagmittel“, Ausgabe August 2021',
  'DGUV Regel 109-017 „Betreiben von Lastaufnahmemitteln und Anschlagmitteln im Hebezeugbetrieb“, Dezember 2020',
];
