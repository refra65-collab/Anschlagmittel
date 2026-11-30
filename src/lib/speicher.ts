import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import type { Anschlagmittel } from './pruefbuch';

const KEY = 'pruefbuch.v1';

type Listener = (liste: Anschlagmittel[]) => void;
let cache: Anschlagmittel[] | null = null;
const listeners = new Set<Listener>();

async function laden(): Promise<Anschlagmittel[]> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Anschlagmittel[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

async function speichern(liste: Anschlagmittel[]): Promise<void> {
  cache = liste;
  listeners.forEach((l) => l(liste));
  await AsyncStorage.setItem(KEY, JSON.stringify(liste));
}

export async function speichereMittel(m: Anschlagmittel): Promise<void> {
  const liste = await laden();
  const i = liste.findIndex((x) => x.id === m.id);
  await speichern(i >= 0 ? liste.map((x) => (x.id === m.id ? m : x)) : [...liste, m]);
}

export async function loescheMittel(id: string): Promise<void> {
  const liste = await laden();
  await speichern(liste.filter((x) => x.id !== id));
}

/** Liefert das Prüfbuch und aktualisiert sich bei jeder Änderung. */
export function usePruefbuch(): { liste: Anschlagmittel[]; geladen: boolean } {
  const [liste, setListe] = useState<Anschlagmittel[]>(cache ?? []);
  const [geladen, setGeladen] = useState(cache !== null);
  const update = useCallback((l: Anschlagmittel[]) => setListe(l), []);
  useEffect(() => {
    listeners.add(update);
    laden().then((l) => {
      setListe(l);
      setGeladen(true);
    });
    return () => {
      listeners.delete(update);
    };
  }, [update]);
  return { liste, geladen };
}
