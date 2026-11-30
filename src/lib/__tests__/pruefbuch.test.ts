import { describe, it, expect } from '@jest/globals';
import { naechstePruefung, pruefStatus, type Anschlagmittel } from '../pruefbuch';

const basis: Anschlagmittel = {
  id: 'a1',
  bezeichnung: '2-Strang-Kette 8 mm',
  art: 'kette',
  identNr: 'K-001',
  tragfaehigkeit: 2.8,
  hersteller: '',
  inBetriebSeit: '2025-01-10',
  prueffristMonate: 12,
  pruefungen: [],
};

describe('naechstePruefung', () => {
  it('ohne Prüfung: Inbetriebnahme + Frist', () => {
    expect(naechstePruefung(basis)).toBe('2026-01-10');
  });

  it('nimmt die letzte Prüfung als Basis, egal in welcher Reihenfolge gespeichert', () => {
    const m: Anschlagmittel = {
      ...basis,
      pruefungen: [
        { id: 'p2', datum: '2026-02-01', pruefer: 'X', ergebnis: 'io', bemerkung: '' },
        { id: 'p1', datum: '2025-06-01', pruefer: 'X', ergebnis: 'io', bemerkung: '' },
      ],
    };
    expect(naechstePruefung(m)).toBe('2027-02-01');
  });

  it('Monatsende wird korrekt behandelt (31.08. + 6 Monate = 28.02.)', () => {
    expect(naechstePruefung({ ...basis, inBetriebSeit: '2025-08-31', prueffristMonate: 6 })).toBe('2026-02-28');
  });
});

describe('pruefStatus', () => {
  it('überfällig, bald fällig, ok', () => {
    expect(pruefStatus(basis, '2026-01-11')).toBe('ueberfaellig');
    expect(pruefStatus(basis, '2025-12-20')).toBe('bald');
    expect(pruefStatus(basis, '2025-06-01')).toBe('ok');
  });

  it('letzte Prüfung „nicht in Ordnung“ = gesperrt', () => {
    const m: Anschlagmittel = {
      ...basis,
      pruefungen: [{ id: 'p1', datum: '2025-06-01', pruefer: 'X', ergebnis: 'nio', bemerkung: 'Längung' }],
    };
    expect(pruefStatus(m, '2025-06-02')).toBe('gesperrt');
  });
});
