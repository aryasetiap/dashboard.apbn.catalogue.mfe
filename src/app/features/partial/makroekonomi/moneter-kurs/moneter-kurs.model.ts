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

export function parseMonetaryResponse(value: unknown): MonetaryData | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (typeof data['source'] !== 'string' || !Array.isArray(data['metrics']) || !Array.isArray(data['exchange']) || !Array.isArray(data['rate']) || !Array.isArray(data['details'])) return null;
  const metric = (item: unknown): MonetaryMetric | null => {
    if (!item || typeof item !== 'object') return null;
    const row = item as Record<string, unknown>;
    if (typeof row['label'] !== 'string' || typeof row['unit'] !== 'string' || typeof row['date'] !== 'string' ||
      (row['date'] !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(row['date'])) ||
      (row['value'] !== undefined && row['value'] !== null && (typeof row['value'] !== 'number' || !Number.isFinite(row['value'])))) return null;
    return { label: row['label'], unit: row['unit'], date: row['date'], value: typeof row['value'] === 'number' ? row['value'] : null };
  };
  const observations = (items: unknown[]): MonetaryObservation[] | null => {
    const rows: MonetaryObservation[] = [];
    for (const item of items) {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      if (typeof row['date'] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row['date']) ||
        (row['value'] !== undefined && row['value'] !== null && (typeof row['value'] !== 'number' || !Number.isFinite(row['value'])))) return null;
      rows.push({ date: row['date'], value: typeof row['value'] === 'number' ? row['value'] : null });
    }
    return rows;
  };
  const metrics = data['metrics'].map(metric);
  const details = data['details'].map(metric);
  const exchange = observations(data['exchange']);
  const rate = observations(data['rate']);
  if (metrics.some(item => item === null) || details.some(item => item === null) || !exchange || !rate) return null;
  return { source: data['source'], example: false, metrics: metrics as MonetaryMetric[], details: details as MonetaryMetric[], exchange, rate };
}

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
