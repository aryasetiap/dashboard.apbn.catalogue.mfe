import { displayDate, displayNumber, normalizeObservations, MonetaryObservation } from '../moneter-kurs/moneter-kurs.model';

export interface MarketSeries { id: string; label: string; unit: string; frequency: string; observations: MonetaryObservation[]; }
export interface MarketData { source: string; example: boolean; series: MarketSeries[]; debt: { value: number | null; unit: string; date: string }; }
export type MarketState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

export function alignedSpread(sbn: MonetaryObservation[], ust: MonetaryObservation[]): MonetaryObservation | null {
  const other = new Map(normalizeObservations(ust).map(row => [row.date, row.value]));
  const aligned = normalizeObservations(sbn).filter(row => row.value !== null && other.get(row.date) != null);
  const last = aligned.at(-1);
  return last ? { date: last.date, value: Math.round((last.value! - other.get(last.date)!) * 10000) / 100 } : null;
}
export { displayDate, displayNumber, normalizeObservations };
