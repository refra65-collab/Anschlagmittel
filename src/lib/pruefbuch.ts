/**
 * Datenmodell und Fristlogik des Prüfbuchs. Datumswerte sind ISO-Strings (JJJJ-MM-TT).
 */

export type Art = 'kette' | 'drahtseil' | 'hebeband' | 'rundschlinge' | 'schaekel' | 'sonstiges';

export const ART_NAMEN: Record<Art, string> = {
  kette: 'Kette',
  drahtseil: 'Drahtseil',
  hebeband: 'Hebeband',
  rundschlinge: 'Rundschlinge',
  schaekel: 'Schäkel',
  sonstiges: 'Sonstiges',
};

export interface Pruefung {
  id: string;
  datum: string;
  pruefer: string;
  /** io = in Ordnung, nio = nicht in Ordnung (ablegen/sperren) */
  ergebnis: 'io' | 'nio';
  bemerkung: string;
}

export interface Anschlagmittel {
  id: string;
  bezeichnung: string;
  art: Art;
  identNr: string;
  /** Tragfähigkeit laut Kennzeichnung in t */
  tragfaehigkeit: number;
  hersteller: string;
  inBetriebSeit: string;
  prueffristMonate: number;
  pruefungen: Pruefung[];
}

export type Status = 'ok' | 'bald' | 'ueberfaellig' | 'gesperrt';

export const STATUS_TEXT: Record<Status, string> = {
  ok: 'In Ordnung',
  bald: 'Prüfung bald fällig',
  ueberfaellig: 'Prüfung überfällig',
  gesperrt: 'Gesperrt – nicht verwenden',
};

/** Ab so vielen Tagen vor Fälligkeit gilt „bald fällig“. */
export const VORWARN_TAGE = 30;

export function letztePruefung(m: Anschlagmittel): Pruefung | undefined {
  return [...m.pruefungen].sort((a, b) => b.datum.localeCompare(a.datum))[0];
}

export function addMonate(iso: string, monate: number): string {
  const [j, mo, t] = iso.split('-').map(Number);
  const ziel = new Date(Date.UTC(j, mo - 1 + monate, 1));
  const letzterTag = new Date(Date.UTC(ziel.getUTCFullYear(), ziel.getUTCMonth() + 1, 0)).getUTCDate();
  ziel.setUTCDate(Math.min(t, letzterTag));
  return ziel.toISOString().slice(0, 10);
}

export function naechstePruefung(m: Anschlagmittel): string {
  const basis = letztePruefung(m)?.datum ?? m.inBetriebSeit;
  return addMonate(basis, m.prueffristMonate);
}

function tageZwischen(von: string, bis: string): number {
  return Math.round((Date.parse(bis) - Date.parse(von)) / 86_400_000);
}

export function heuteIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function pruefStatus(m: Anschlagmittel, heute: string = heuteIso()): Status {
  if (letztePruefung(m)?.ergebnis === 'nio') return 'gesperrt';
  const rest = tageZwischen(heute, naechstePruefung(m));
  if (rest < 0) return 'ueberfaellig';
  if (rest <= VORWARN_TAGE) return 'bald';
  return 'ok';
}

/** JJJJ-MM-TT → TT.MM.JJJJ */
export function datumDe(iso: string): string {
  const [j, m, t] = iso.split('-');
  return `${t}.${m}.${j}`;
}

/** TT.MM.JJJJ → JJJJ-MM-TT, oder null bei ungültiger Eingabe */
export function datumIso(de: string): string | null {
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(de.trim());
  if (!m) return null;
  const iso = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  const d = new Date(iso + 'T00:00:00Z');
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) return null;
  return iso;
}

export function neueId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
