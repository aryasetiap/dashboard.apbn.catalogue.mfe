export interface MonetaryObservation { date: string; value: number | null; }
export interface MonetaryMetric { label: string; value: number | null; unit: string; date: string; }
export interface MonetaryData {
  source: string; example: boolean;
  metrics: MonetaryMetric[];
  exchange: MonetaryObservation[];
  rate: MonetaryObservation[];
  details: MonetaryMetric[];
}
export type MonetaryState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

export function normalizeObservations(rows: MonetaryObservation[]): MonetaryObservation[] {
  return rows.filter(row => /^\d{4}-\d{2}-\d{2}$/.test(row.date) && !Number.isNaN(Date.parse(`${row.date}T00:00:00Z`)) && new Date(`${row.date}T00:00:00Z`).toISOString().slice(0, 10) === row.date)
    .map(row => ({ date: row.date, value: typeof row.value === 'number' && Number.isFinite(row.value) ? row.value : null }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
export function displayNumber(value: number | null): string {
  return typeof value === 'number' && Number.isFinite(value) ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value) : '—';
}
export function displayDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(parsed) : '—';
}
