/**
 * Tragfähigkeit von Anschlagmitteln nach dem vereinfachten Verfahren
 * (Pauschalfaktoren) gemäß DIN EN 818-4 (Ketten), DIN EN 13414-1 (Drahtseile),
 * DIN EN 1492-1/-2 (Hebebänder/Rundschlingen) bzw. DGUV Information 209-021.
 *
 * FACHLICH VOR VERÖFFENTLICHUNG PRÜFEN.
 *
 * Annahmen:
 * - Neigungswinkel β = Winkel zwischen Strang und Senkrechter.
 * - 3- und 4-Strang: Es wird angenommen, dass sich die Last auf 3 Stränge verteilt (Faktor 2,1 / 1,5).
 *   Bei unsymmetrischer Lastverteilung gilt das nicht.
 * - Schnürgang: zusätzlich 0,8.
 * - Umgelegt (Hängegang): nur Einzelstrang aus Textil.
 */

export type Material = 'kette' | 'drahtseil' | 'hebeband' | 'rundschlinge';
export type Anschlagart = 'direkt' | 'geschnuert' | 'umgelegt';
export type Straenge = 1 | 2 | 3 | 4;

export const MATERIAL_NAMEN: Record<Material, string> = {
  kette: 'Kette',
  drahtseil: 'Drahtseil',
  hebeband: 'Hebeband',
  rundschlinge: 'Rundschlinge',
};

export const ANSCHLAGART_NAMEN: Record<Anschlagart, string> = {
  direkt: 'Direkt',
  geschnuert: 'Geschnürt',
  umgelegt: 'Umgelegt',
};

export const MAX_WINKEL = 60;
/** Bis zu diesem Winkel gilt ein umgelegter Strang als „parallel“. */
export const PARALLEL_WINKEL = 7;
export const SCHNUERGANG_FAKTOR = 0.8;

export interface Anschlag {
  material: Material;
  straenge: Straenge;
  /** Neigungswinkel β in Grad (0 = senkrecht). */
  winkel: number;
  anschlagart: Anschlagart;
}

export type Ergebnis<T> = ({ ok: true } & T) | { ok: false; fehler: string };

const istTextil = (m: Material) => m === 'hebeband' || m === 'rundschlinge';

export function faktorFuer(a: Anschlag): Ergebnis<{ faktor: number }> {
  if (!Number.isFinite(a.winkel) || a.winkel < 0) {
    return { ok: false, fehler: 'Bitte einen gültigen Neigungswinkel eingeben.' };
  }
  if (a.winkel > MAX_WINKEL) {
    return { ok: false, fehler: `Neigungswinkel über ${MAX_WINKEL}° ist unzulässig.` };
  }
  const steil = a.winkel <= 45; // 0–45°

  if (a.anschlagart === 'umgelegt') {
    if (!istTextil(a.material) || a.straenge !== 1) {
      return { ok: false, fehler: 'Umgelegt ist hier nur für einen einzelnen Hebeband- oder Rundschlingen-Strang vorgesehen.' };
    }
    if (a.winkel <= PARALLEL_WINKEL) return { ok: true, faktor: 2.0 };
    return { ok: true, faktor: steil ? 1.4 : 1.0 };
  }

  let faktor: number;
  if (a.straenge === 1) faktor = 1.0;
  else if (a.straenge === 2) faktor = steil ? 1.4 : 1.0;
  else faktor = steil ? 2.1 : 1.5;

  if (a.anschlagart === 'geschnuert') faktor = faktor * SCHNUERGANG_FAKTOR;
  return { ok: true, faktor: runde(faktor) };
}

export function berechneTragfaehigkeit(
  a: Anschlag & { strangTragfaehigkeit: number },
): Ergebnis<{ tragfaehigkeit: number; faktor: number }> {
  if (!Number.isFinite(a.strangTragfaehigkeit) || a.strangTragfaehigkeit <= 0) {
    return { ok: false, fehler: 'Bitte die Tragfähigkeit eines Strangs (laut Kennzeichnung) eingeben.' };
  }
  const f = faktorFuer(a);
  if (!f.ok) return f;
  return { ok: true, faktor: f.faktor, tragfaehigkeit: runde(a.strangTragfaehigkeit * f.faktor) };
}

export function benoetigteStrangTragfaehigkeit(
  a: Anschlag & { last: number },
): Ergebnis<{ strangTragfaehigkeit: number; faktor: number }> {
  if (!Number.isFinite(a.last) || a.last <= 0) {
    return { ok: false, fehler: 'Bitte das Lastgewicht eingeben.' };
  }
  const f = faktorFuer(a);
  if (!f.ok) return f;
  return { ok: true, faktor: f.faktor, strangTragfaehigkeit: runde(a.last / f.faktor) };
}

function runde(x: number): number {
  return Math.round(x * 1000) / 1000;
}

/** Zahl im deutschen Format, z. B. 2,8 */
export function formatT(x: number): string {
  return x.toLocaleString('de-DE', { maximumFractionDigits: 2 });
}

/** Eingabe mit Komma oder Punkt in Zahl umwandeln. */
export function parseZahl(s: string): number {
  return Number(s.replace(',', '.').trim());
}
