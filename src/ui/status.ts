import type { Status } from '../lib/pruefbuch';
import { farben } from './theme';

export const STATUS_FARBE: Record<Status, string> = {
  ok: farben.ok,
  bald: farben.warnung,
  ueberfaellig: farben.fehler,
  gesperrt: farben.fehler,
};
