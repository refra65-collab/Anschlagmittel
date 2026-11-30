import { describe, it, expect } from '@jest/globals';
import {
  berechneTragfaehigkeit,
  benoetigteStrangTragfaehigkeit,
  faktorFuer,
} from '../tragfaehigkeit';

describe('faktorFuer', () => {
  it('Einzelstrang direkt = 1,0', () => {
    expect(faktorFuer({ material: 'kette', straenge: 1, winkel: 0, anschlagart: 'direkt' })).toEqual({ ok: true, faktor: 1 });
  });

  it('2-Strang 0–45° = 1,4 und 45–60° = 1,0', () => {
    expect(faktorFuer({ material: 'kette', straenge: 2, winkel: 30, anschlagart: 'direkt' })).toEqual({ ok: true, faktor: 1.4 });
    expect(faktorFuer({ material: 'kette', straenge: 2, winkel: 45, anschlagart: 'direkt' })).toEqual({ ok: true, faktor: 1.4 });
    expect(faktorFuer({ material: 'kette', straenge: 2, winkel: 50, anschlagart: 'direkt' })).toEqual({ ok: true, faktor: 1.0 });
    expect(faktorFuer({ material: 'kette', straenge: 2, winkel: 60, anschlagart: 'direkt' })).toEqual({ ok: true, faktor: 1.0 });
  });

  it('3- und 4-Strang 0–45° = 2,1 und 45–60° = 1,5', () => {
    expect(faktorFuer({ material: 'drahtseil', straenge: 4, winkel: 40, anschlagart: 'direkt' })).toEqual({ ok: true, faktor: 2.1 });
    expect(faktorFuer({ material: 'drahtseil', straenge: 3, winkel: 55, anschlagart: 'direkt' })).toEqual({ ok: true, faktor: 1.5 });
  });

  it('Neigungswinkel über 60° ist unzulässig', () => {
    const r = faktorFuer({ material: 'kette', straenge: 2, winkel: 61, anschlagart: 'direkt' });
    expect(r.ok).toBe(false);
  });

  it('negativer Winkel ist ungültig', () => {
    expect(faktorFuer({ material: 'kette', straenge: 2, winkel: -1, anschlagart: 'direkt' }).ok).toBe(false);
  });

  it('Schnürgang reduziert auf 80 %', () => {
    expect(faktorFuer({ material: 'hebeband', straenge: 1, winkel: 0, anschlagart: 'geschnuert' })).toEqual({ ok: true, faktor: 0.8 });
    const r = faktorFuer({ material: 'rundschlinge', straenge: 2, winkel: 30, anschlagart: 'geschnuert' });
    expect(wert(r, "faktor")).toBeCloseTo(1.12);
  });

  it('Umgelegt (Hängegang) bei Textil: parallel 2,0 / 0–45° 1,4 / 45–60° 1,0', () => {
    expect(faktorFuer({ material: 'rundschlinge', straenge: 1, winkel: 0, anschlagart: 'umgelegt' })).toEqual({ ok: true, faktor: 2.0 });
    expect(faktorFuer({ material: 'hebeband', straenge: 1, winkel: 30, anschlagart: 'umgelegt' })).toEqual({ ok: true, faktor: 1.4 });
    expect(faktorFuer({ material: 'hebeband', straenge: 1, winkel: 50, anschlagart: 'umgelegt' })).toEqual({ ok: true, faktor: 1.0 });
  });

  it('Umgelegt ist nur für Einzelstrang aus Textil vorgesehen', () => {
    expect(faktorFuer({ material: 'kette', straenge: 1, winkel: 0, anschlagart: 'umgelegt' }).ok).toBe(false);
    expect(faktorFuer({ material: 'hebeband', straenge: 2, winkel: 0, anschlagart: 'umgelegt' }).ok).toBe(false);
  });
});

describe('berechneTragfaehigkeit', () => {
  it('2-Strang-Kette 8 mm (2,0 t) bei 30° trägt 2,8 t', () => {
    const r = berechneTragfaehigkeit({ material: 'kette', straenge: 2, winkel: 30, anschlagart: 'direkt', strangTragfaehigkeit: 2.0 });
    expect(wert(r, "tragfaehigkeit")).toBeCloseTo(2.8);
  });

  it('Tragfähigkeit muss positiv sein', () => {
    expect(berechneTragfaehigkeit({ material: 'kette', straenge: 1, winkel: 0, anschlagart: 'direkt', strangTragfaehigkeit: 0 }).ok).toBe(false);
  });
});

describe('benoetigteStrangTragfaehigkeit', () => {
  it('5 t Last mit 4-Strang bei 50° braucht 3,34 t je Strang', () => {
    const r = benoetigteStrangTragfaehigkeit({ material: 'kette', straenge: 4, winkel: 50, anschlagart: 'direkt', last: 5 });
    expect(wert(r, "strangTragfaehigkeit")).toBeCloseTo(3.333, 2);
  });
});

function wert(r: { ok: boolean } & Record<string, unknown>, key: string): number {
  if (!r.ok) throw new Error('Ergebnis nicht ok: ' + JSON.stringify(r));
  return r[key] as number;
}
