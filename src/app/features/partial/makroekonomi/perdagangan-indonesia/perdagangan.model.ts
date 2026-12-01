import { formatPeriod, normalizeObservations } from '../inflasi/inflasi.model';

export interface TradeObservation { period: string; exports: number | null; imports: number | null; }
export interface TradeDetail { label: string; value: number | null; unit: string; period: string; }
export interface TradeData { source: string; example: boolean; observations: TradeObservation[]; details: TradeDetail[]; }
export type TradeState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

export function normalizeTrade(items: TradeObservation[]): TradeObservation[] {
  return normalizeObservations(items.map(item => ({ period: item.period, yoy: item.exports, mom: item.imports })))
    .map(item => ({ period: item.period, exports: item.yoy, imports: item.mom }));
}
export function tradeBalance(row: TradeObservation | undefined): number | null {
  if (!row || row.exports === null || row.imports === null) return null;
  return Math.round((row.exports - row.imports) * 100) / 100;
}
export function formatTrade(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}
export { formatPeriod };
