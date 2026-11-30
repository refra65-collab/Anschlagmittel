/**
 * Tragfähigkeit von Anschlagmitteln – ausschließlich nach den Belastungstabellen der
 * DGUV Information 209-021 (08/2021) und den Regeln der DGUV Regel 109-017 (12/2020).
 *
 * - Ketten und Drahtseile: Wert direkt aus der Tabelle (Nenndicke/Nenndurchmesser).
 * - Hebebänder/Rundschlingen: Tragfähigkeit laut Etikett × Faktor (die Tabellenwerte sind exakt diese Produkte).
 * - Mehrstrang: „Beim Anschlagen mit mehreren Strängen dürfen nur zwei Stränge als tragend angenommen werden.
 *   Dies gilt nicht, wenn sichergestellt ist, dass sich die Last gleichmäßig auch auf weitere Stränge verteilt.“
 * - Neigungswinkel über 60° unzulässig.
 */
import {
  DURCHMESSER_TABELLEN,
  TEXTIL_FAKTOR,
  TEXTIL_PARALLEL_TOLERANZ,
  type TabellenId,
} from './tabellen';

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

export const istTextil = (m: Material) => m === 'hebeband' || m === 'rundschlinge';

export interface Anschlag {
  material: Material;
  straenge: Straenge;
  /** Neigungswinkel β in Grad (0 = senkrecht). Bei 1 Strang direkt/geschnürt ohne Bedeutung. */
  winkel: number;
  anschlagart: Anschlagart;
  /** Nur 3/4 Stränge: gleichmäßige Lastverteilung auf alle Stränge ist sichergestellt. */
  gleichmaessig: boolean;
  /** Kette: 'gk8' | 'gk10'. Drahtseil: 'seil'. */
  tabelle?: TabellenId;
}

export type Ergebnis<T> = ({ ok: true } & T) | { ok: false; fehler: string };

export interface Wert {
  kg: number;
  /** true, wenn bei 3/4 Strängen nur 2 Stränge als tragend gerechnet wurden */
  nurZweiTragend: boolean;
}

/** Prüft die Kombination und liefert die Tabellenspalte bzw. den Faktor. */
function pruefe(a: Anschlag): Ergebnis<{ steil: boolean; effStraenge: Straenge }> {
  const winkelNoetig = a.straenge > 1 || a.anschlagart === 'umgelegt';
  if (winkelNoetig) {
    if (!Number.isFinite(a.winkel) || a.winkel < 0) return { ok: false, fehler: 'Bitte einen gültigen Neigungswinkel eingeben.' };
    if (a.winkel > MAX_WINKEL) return { ok: false, fehler: 'Neigungswinkel über 60° ist unzulässig.' };
  }
  if (a.anschlagart === 'umgelegt' && (!istTextil(a.material) || a.straenge !== 1)) {
    return { ok: false, fehler: '„Umgelegt“ gibt es in der DGUV-Tabelle nur für ein einzelnes Hebeband bzw. eine Rundschlinge.' };
  }
  if (istTextil(a.material) && a.straenge > 2) {
    return { ok: false, fehler: 'Für Hebebänder und Rundschlingen enthält die DGUV-Tabelle nur Werte für ein oder zwei Stränge.' };
  }
  if (a.anschlagart === 'geschnuert' && a.straenge > 2) {
    return { ok: false, fehler: 'Für den Schnürgang enthält die DGUV-Tabelle nur Werte für ein oder zwei Stränge.' };
  }
  const effStraenge: Straenge = a.straenge > 2 && !a.gleichmaessig ? 2 : a.straenge;
  return { ok: true, steil: !winkelNoetig || a.winkel <= 45, effStraenge };
}

function textilFaktor(a: Anschlag, steil: boolean, straenge: Straenge): number {
  const F = TEXTIL_FAKTOR;
  if (a.anschlagart === 'umgelegt') {
    if (a.winkel <= TEXTIL_PARALLEL_TOLERANZ) return F.umgelegtParallel;
    return steil ? F.umgelegtBis45 : F.umgelegt45bis60;
  }
  if (straenge === 1) return a.anschlagart === 'geschnuert' ? F.geschnuert : F.direkt;
  if (a.anschlagart === 'geschnuert') return steil ? F.zweiGeschnuertBis45 : F.zweiGeschnuert45bis60;
  return steil ? F.zweiDirektBis45 : F.zweiDirekt45bis60;
}

function spalte(steil: boolean, straenge: Straenge): number {
  if (straenge === 1) return 0;
  if (straenge === 2) return steil ? 1 : 2;
  return steil ? 3 : 4;
}

/** Kette oder Drahtseil: Tragfähigkeit des Gehänges aus der DGUV-Tabelle. */
export function tragfaehigkeitTabelle(a: Anschlag & { nenndicke: number }): Ergebnis<Wert> {
  const p = pruefe(a);
  if (!p.ok) return p;
  if (!a.tabelle) return { ok: false, fehler: 'Bitte Güteklasse bzw. Seilart wählen.' };
  const t = DURCHMESSER_TABELLEN[a.tabelle];
  const nurZwei = a.straenge > 2 && p.effStraenge === 2;
  if (a.anschlagart === 'geschnuert') {
    const z = t.geschnuert[a.nenndicke];
    if (!z) return { ok: false, fehler: 'Diese Nenndicke steht nicht in der DGUV-Tabelle.' };
    return { ok: true, kg: z[spalte(p.steil, p.effStraenge)], nurZweiTragend: nurZwei };
  }
  const z = t.direkt[a.nenndicke];
  if (!z) return { ok: false, fehler: 'Diese Nenndicke steht nicht in der DGUV-Tabelle.' };
  return { ok: true, kg: z[spalte(p.steil, p.effStraenge)], nurZweiTragend: nurZwei };
}

/** Hebeband/Rundschlinge: Tragfähigkeit laut Etikett (direkt, kg) × Faktor der DGUV-Tabelle. */
export function tragfaehigkeitTextil(a: Anschlag & { etikettKg: number }): Ergebnis<Wert & { faktor: number }> {
  if (!Number.isFinite(a.etikettKg) || a.etikettKg <= 0) {
    return { ok: false, fehler: 'Bitte die Tragfähigkeit laut Etikett eingeben.' };
  }
  const p = pruefe(a);
  if (!p.ok) return p;
  const faktor = textilFaktor(a, p.steil, p.effStraenge);
  return { ok: true, kg: Math.round(a.etikettKg * faktor), faktor, nurZweiTragend: false };
}

/** Kette/Drahtseil: kleinste Nenndicke der Tabelle, die die Last trägt. */
export function kleinsteNenndicke(a: Anschlag & { lastKg: number }): Ergebnis<Wert & { nenndicke: number }> {
  if (!Number.isFinite(a.lastKg) || a.lastKg <= 0) return { ok: false, fehler: 'Bitte das Lastgewicht eingeben.' };
  const p = pruefe(a);
  if (!p.ok) return p;
  if (!a.tabelle) return { ok: false, fehler: 'Bitte Güteklasse bzw. Seilart wählen.' };
  const dicken = Object.keys(DURCHMESSER_TABELLEN[a.tabelle].direkt).map(Number).sort((x, y) => x - y);
  for (const d of dicken) {
    const r = tragfaehigkeitTabelle({ ...a, nenndicke: d });
    if (r.ok && r.kg >= a.lastKg) return { ...r, nenndicke: d };
  }
  return { ok: false, fehler: 'Keine Nenndicke in der DGUV-Tabelle reicht für diese Last.' };
}

/** Hebeband/Rundschlinge: benötigte Tragfähigkeit (direkt) je Band. */
export function benoetigteTextilTragfaehigkeit(a: Anschlag & { lastKg: number }): Ergebnis<{ kg: number; faktor: number; nurZweiTragend: boolean }> {
  if (!Number.isFinite(a.lastKg) || a.lastKg <= 0) return { ok: false, fehler: 'Bitte das Lastgewicht eingeben.' };
  const p = pruefe(a);
  if (!p.ok) return p;
  const faktor = textilFaktor(a, p.steil, p.effStraenge);
  return { ok: true, kg: Math.ceil(a.lastKg / faktor), faktor, nurZweiTragend: false };
}

/** kg → „2,8 t“ bzw. „850 kg“ */
export function formatLast(kg: number): string {
  if (kg < 1000) return `${kg.toLocaleString('de-DE')} kg`;
  return `${(kg / 1000).toLocaleString('de-DE', { maximumFractionDigits: 3 })} t`;
}

/** Zahl im deutschen Format, z. B. 2,8 */
export function formatT(x: number): string {
  return x.toLocaleString('de-DE', { maximumFractionDigits: 2 });
}

/** Eingabe mit Komma oder Punkt in Zahl umwandeln. */
export function parseZahl(s: string): number {
  return Number(s.replace(',', '.').trim());
}
