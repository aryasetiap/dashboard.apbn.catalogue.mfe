import { formatPeriod, normalizeObservations } from '../inflasi/inflasi.model';

export interface CommodityObservation { period: string; value: number | null; }
export interface CommoditySeries { id: string; label: string; benchmark: string; unit: string; frequency: string; observations: CommodityObservation[]; }
export interface CommodityData { source: string; example: boolean; series: CommoditySeries[]; }
export type CommodityState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

export function normalizeCommodity(items: CommodityObservation[]): CommodityObservation[] {
  return normalizeObservations(items.map(row => ({ period: row.period, yoy: row.value, mom: null })))
    .map(row => ({ period: row.period, value: row.yoy }));
}
export function percentageChange(rows: CommodityObservation[]): number | null {
  const current = rows.at(-1)?.value;
  const previous = rows.at(-2)?.value;
  if (current == null || previous == null || !Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null;
  return (current - previous) / previous * 100;
}
export function formatValue(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}
export { formatPeriod };
