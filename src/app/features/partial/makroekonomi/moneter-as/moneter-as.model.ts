import { MonetaryObservation, normalizeObservations } from '../moneter-kurs/moneter-kurs.model';
export interface UsSeries { id: string; label: string; unit: string; frequency: string; observations: MonetaryObservation[]; }
export interface UsData { source: string; example: boolean; series: UsSeries[]; }
export type UsState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'stale' | 'unavailable';

export function yieldSpread(ten: MonetaryObservation[], two: MonetaryObservation[]): MonetaryObservation[] {
  const first = new Map(normalizeObservations(ten).map(row => [row.date, row.value]));
  const second = new Map(normalizeObservations(two).map(row => [row.date, row.value]));
  return [...new Set([...first.keys(), ...second.keys()])].sort().map(date => {
    const a = first.get(date), b = second.get(date);
    return { date, value: a == null || b == null ? null : Math.round((a - b) * 10000) / 100 };
  });
}
export function filterMonths(rows: MonetaryObservation[], months: number): MonetaryObservation[] {
  const sorted = normalizeObservations(rows);
  const latest = sorted.at(-1);
  if (!latest) return [];
  const [year, month, day] = latest.date.split('-').map(Number);
  const target = new Date(Date.UTC(year, month - 1 - months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  const cutoff = target.toISOString().slice(0, 10);
  return sorted.filter(row => row.date > cutoff);
}
