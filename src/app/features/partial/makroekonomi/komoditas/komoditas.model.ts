import { formatPeriod, normalizeObservations } from '../inflasi/inflasi.model';

export interface CommodityObservation { period: string; value: number | null; periodStart?: string | null; periodEnd?: string | null; }
export interface CommoditySeries { id: string; label: string; benchmark: string; unit: string; frequency: string; source?: string; observations: CommodityObservation[]; }
export interface CommodityData { source: string; example: boolean; series: CommoditySeries[]; }
export type CommodityState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

export function parseCommodityResponse(value: unknown): CommodityData | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (typeof data['source'] !== 'string' || !Array.isArray(data['series'])) return null;
  const ids = new Set<string>();
  const series: CommoditySeries[] = [];
  for (const item of data['series']) {
    if (!item || typeof item !== 'object') return null;
    const s = item as Record<string, unknown>;
    if (typeof s['id'] !== 'string' || ids.has(s['id']) || typeof s['label'] !== 'string' || typeof s['benchmark'] !== 'string' || typeof s['unit'] !== 'string' || typeof s['frequency'] !== 'string' || typeof s['source'] !== 'string' || !Array.isArray(s['observations'])) return null;
    ids.add(s['id']);
    const observations: CommodityObservation[] = [];
    for (const row of s['observations']) {
      if (!row || typeof row !== 'object' || typeof row.period !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(row.period) || (row.value != null && (typeof row.value !== 'number' || !Number.isFinite(row.value)))) return null;
      if ((row.periodStart != null && (typeof row.periodStart !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.periodStart))) || (row.periodEnd != null && (typeof row.periodEnd !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.periodEnd)))) return null;
      observations.push({ period: row.period, value: row.value ?? null, periodStart: row.periodStart, periodEnd: row.periodEnd });
    }
    series.push({ id: s['id'], label: s['label'], benchmark: s['benchmark'], unit: s['unit'], frequency: s['frequency'], source: s['source'], observations });
  }
  return { source: data['source'], example: false, series };
}

export function normalizeCommodity(items: CommodityObservation[]): CommodityObservation[] {
  return normalizeObservations(items.map(row => ({ period: row.period, yoy: row.value, mom: null })))
    .map(row => {
      const original = items.find(item => item.period === row.period);
      return original?.periodStart && original.periodEnd
        ? { period: row.period, value: row.yoy, periodStart: original.periodStart, periodEnd: original.periodEnd }
        : { period: row.period, value: row.yoy };
    });
}
export function percentageChange(rows: CommodityObservation[]): number | null {
  const latestRow = rows.at(-1); const previousRow = rows.at(-2);
  if (!latestRow || !previousRow || !/^\d{4}-(0[1-9]|1[0-2])$/.test(latestRow.period) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(previousRow.period)) return null;
  const monthIndex = (period: string) => Number(period.slice(0, 4)) * 12 + Number(period.slice(5));
  if (monthIndex(latestRow.period) - monthIndex(previousRow.period) !== 1) return null;
  const current = latestRow.value;
  const previous = previousRow.value;
  if (current == null || previous == null || !Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null;
  return (current - previous) / previous * 100;
}
export function formatValue(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}
export { formatPeriod };
