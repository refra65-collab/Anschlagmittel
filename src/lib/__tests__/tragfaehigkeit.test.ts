import { describe, it, expect } from '@jest/globals';
import {
  benoetigteTextilTragfaehigkeit,
  kleinsteNenndicke,
  tragfaehigkeitTabelle,
  tragfaehigkeitTextil,
  type Anschlag,
} from '../tragfaehigkeit';

const kette = (x: Partial<Anschlag> = {}): Anschlag => ({
  material: 'kette',
  tabelle: 'gk8',
  straenge: 2,
  winkel: 30,
  anschlagart: 'direkt',
  gleichmaessig: false,
  ...x,
});
const band = (x: Partial<Anschlag> = {}): Anschlag => ({
  material: 'hebeband',
  straenge: 1,
  winkel: 0,
  anschlagart: 'direkt',
  gleichmaessig: false,
  ...x,
});

function kg(r: { ok: true; kg: number } | { ok: false; fehler: string }): number {
  if (!r.ok) throw new Error('nicht ok: ' + r.fehler);
  return r.kg;
}

describe('Ketten und Seile – Werte direkt aus DGUV 209-021', () => {
  it('GK8 10 mm, 2 Stränge 0–45° = 4 250 kg (Tabelle, nicht 3 150 × 1,4)', () => {
    expect(kg(tragfaehigkeitTabelle({ ...kette({ winkel: 45 }), nenndicke: 10 }))).toBe(4250);
  });

  it('GK8 8 mm: Einzelstrang 2 000, 2 Stränge 45–60° 2 000', () => {
    expect(kg(tragfaehigkeitTabelle({ ...kette({ straenge: 1 }), nenndicke: 8 }))).toBe(2000);
    expect(kg(tragfaehigkeitTabelle({ ...kette({ winkel: 50 }), nenndicke: 8 }))).toBe(2000);
  });

  it('4 Stränge ohne gleichmäßige Lastverteilung: nur zwei Stränge tragend', () => {
    const r = tragfaehigkeitTabelle({ ...kette({ straenge: 4, winkel: 40 }), nenndicke: 8 });
    expect(kg(r)).toBe(2800);
    expect(r.ok && r.nurZweiTragend).toBe(true);
  });

  it('4 Stränge mit gleichmäßiger Lastverteilung: Spalte Drei- und Vierstrang', () => {
    expect(kg(tragfaehigkeitTabelle({ ...kette({ straenge: 4, winkel: 40, gleichmaessig: true }), nenndicke: 8 }))).toBe(4250);
    expect(kg(tragfaehigkeitTabelle({ ...kette({ straenge: 3, winkel: 55, gleichmaessig: true }), nenndicke: 8 }))).toBe(3000);
  });

  it('Schnürgang GK8 8 mm: 1 600 / 2 240 / 1 600', () => {
    expect(kg(tragfaehigkeitTabelle({ ...kette({ straenge: 1, anschlagart: 'geschnuert' }), nenndicke: 8 }))).toBe(1600);
    expect(kg(tragfaehigkeitTabelle({ ...kette({ anschlagart: 'geschnuert' }), nenndicke: 8 }))).toBe(2240);
    expect(kg(tragfaehigkeitTabelle({ ...kette({ anschlagart: 'geschnuert', winkel: 60 }), nenndicke: 8 }))).toBe(1600);
  });

  it('Schnürgang mit 3/4 Strängen steht nicht in der Tabelle', () => {
    expect(tragfaehigkeitTabelle({ ...kette({ straenge: 3, anschlagart: 'geschnuert' }), nenndicke: 8 }).ok).toBe(false);
  });

  it('GK10 und Drahtseil', () => {
    expect(kg(tragfaehigkeitTabelle({ ...kette({ tabelle: 'gk10', straenge: 1 }), nenndicke: 13 }))).toBe(6700);
    expect(kg(tragfaehigkeitTabelle({ ...kette({ material: 'drahtseil', tabelle: 'seil' }), nenndicke: 16 }))).toBe(3850);
  });

  it('über 60° unzulässig, unbekannte Nenndicke abgelehnt', () => {
    expect(tragfaehigkeitTabelle({ ...kette({ winkel: 61 }), nenndicke: 8 }).ok).toBe(false);
    expect(tragfaehigkeitTabelle({ ...kette(), nenndicke: 7 }).ok).toBe(false);
  });

  it('kleinste Nenndicke für 5 t, 2 Stränge 0–45°, GK8 → 10 mm (4 250 reicht nicht) → 13 mm', () => {
    const r = kleinsteNenndicke({ ...kette(), lastKg: 5000 });
    expect(r.ok && r.nenndicke).toBe(13);
    expect(kg(r)).toBe(7500);
  });
});

describe('Hebebänder und Rundschlingen – Faktoren der DGUV-Tabelle', () => {
  it('violett 1 000 kg: direkt / geschnürt / umgelegt', () => {
    expect(kg(tragfaehigkeitTextil({ ...band(), etikettKg: 1000 }))).toBe(1000);
    expect(kg(tragfaehigkeitTextil({ ...band({ anschlagart: 'geschnuert' }), etikettKg: 1000 }))).toBe(800);
    expect(kg(tragfaehigkeitTextil({ ...band({ anschlagart: 'umgelegt', winkel: 6 }), etikettKg: 1000 }))).toBe(2000);
    expect(kg(tragfaehigkeitTextil({ ...band({ anschlagart: 'umgelegt', winkel: 7 }), etikettKg: 1000 }))).toBe(1400);
    expect(kg(tragfaehigkeitTextil({ ...band({ anschlagart: 'umgelegt', winkel: 50 }), etikettKg: 1000 }))).toBe(1000);
  });

  it('zwei Bänder: 1 400 / 1 000, geschnürt 1 120 / 800', () => {
    expect(kg(tragfaehigkeitTextil({ ...band({ straenge: 2, winkel: 45 }), etikettKg: 1000 }))).toBe(1400);
    expect(kg(tragfaehigkeitTextil({ ...band({ straenge: 2, winkel: 46 }), etikettKg: 1000 }))).toBe(1000);
    expect(kg(tragfaehigkeitTextil({ ...band({ straenge: 2, winkel: 30, anschlagart: 'geschnuert' }), etikettKg: 1000 }))).toBe(1120);
    expect(kg(tragfaehigkeitTextil({ ...band({ straenge: 2, winkel: 50, anschlagart: 'geschnuert' }), etikettKg: 1000 }))).toBe(800);
  });

  it('mehr als zwei Bänder und umgelegt bei Ketten: nicht in der Tabelle', () => {
    expect(tragfaehigkeitTextil({ ...band({ straenge: 3, winkel: 30 }), etikettKg: 1000 }).ok).toBe(false);
    expect(tragfaehigkeitTabelle({ ...kette({ straenge: 1, anschlagart: 'umgelegt' }), nenndicke: 8 }).ok).toBe(false);
  });

  it('benötigte Tragfähigkeit je Band: 5 t mit 2 Bändern bei 30° → 3 572 kg', () => {
    expect(kg(benoetigteTextilTragfaehigkeit({ ...band({ straenge: 2, winkel: 30 }), lastKg: 5000 }))).toBe(3572);
  });
});
