import { formatPeriod, normalizeObservations } from '../inflasi/inflasi.model';

export interface TradeObservation { period: string; exports: number | null; imports: number | null; balance?: number | null; }
export interface TradeDetail { label: string; value: number | null; unit: string; period: string; source?: string; }
export interface TradeData { source: string; example: boolean; observations: TradeObservation[]; details: TradeDetail[]; }
export type TradeState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

export function normalizeTrade(items: TradeObservation[]): TradeObservation[] {
  const balance = new Map(items.map(item => [item.period, item.balance]));
  return normalizeObservations(items.map(item => ({ period: item.period, yoy: item.exports, mom: item.imports })))
    .map(item => ({ period: item.period, exports: item.yoy, imports: item.mom, ...(balance.get(item.period) !== undefined ? { balance: balance.get(item.period) } : {}) }));
}
export function tradeBalance(row: TradeObservation | undefined): number | null {
  if (row?.balance != null && Number.isFinite(row.balance)) return row.balance;
  if (!row || row.exports === null || row.imports === null) return null;
  return Math.round((row.exports - row.imports) * 100) / 100;
}
export function parseTradeResponse(value: unknown): TradeData | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (typeof data['source'] !== 'string' || !Array.isArray(data['observations']) || !Array.isArray(data['details'])) return null;
  const number = (v: unknown) => v == null || (typeof v === 'number' && Number.isFinite(v));
  if (!data['observations'].every((x: any) => x && typeof x.period === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(x.period) && number(x.exports) && number(x.imports) && number(x.balance))) return null;
  if (!data['details'].every((x: any) => x && typeof x.label === 'string' && typeof x.unit === 'string' && typeof x.period === 'string' && typeof x.source === 'string' && number(x.value))) return null;
  return { source: data['source'], example: false, observations: data['observations'].map((x: any) => ({ period: x.period, exports: x.exports ?? null, imports: x.imports ?? null, balance: x.balance ?? null })), details: data['details'].map((x: any) => ({ label: x.label, unit: x.unit, period: x.period, source: x.source, value: x.value ?? null })) };
}
export function formatTrade(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}
export { formatPeriod };
