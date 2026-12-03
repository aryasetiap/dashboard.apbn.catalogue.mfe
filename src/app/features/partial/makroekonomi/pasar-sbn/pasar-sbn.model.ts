import { displayDate, displayNumber, normalizeObservations, MonetaryObservation } from '../moneter-kurs/moneter-kurs.model';

export interface MarketSeries { id: string; label: string; unit: string; frequency: string; source?: string; observations: MonetaryObservation[]; }
export interface MarketData { source: string; example: boolean; series: MarketSeries[]; debt: { value: number | null; unit: string; date: string }; }
export type MarketState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

export function parseMarketResponse(value: unknown): MarketData | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (typeof data['source'] !== 'string' || !Array.isArray(data['series']) || !data['debt'] || typeof data['debt'] !== 'object') return null;
  const series: MarketSeries[] = [];
  for (const item of data['series']) {
    if (!item || typeof item !== 'object') return null;
    const row = item as Record<string, unknown>;
    if (typeof row['id'] !== 'string' || typeof row['label'] !== 'string' || typeof row['unit'] !== 'string' ||
      typeof row['frequency'] !== 'string' || typeof row['source'] !== 'string' || !Array.isArray(row['observations'])) return null;
    const observations: MonetaryObservation[] = [];
    for (const observation of row['observations']) {
      if (!observation || typeof observation !== 'object') return null;
      const point = observation as Record<string, unknown>;
      if (typeof point['date'] !== 'string' || !validDate(point['date']) ||
        (point['value'] != null && typeof point['value'] !== 'number') ||
        (typeof point['value'] === 'number' && !Number.isFinite(point['value']))) return null;
      observations.push({ date: point['date'], value: typeof point['value'] === 'number' ? point['value'] : null });
    }
    series.push({ id: row['id'], label: row['label'], unit: row['unit'], frequency: row['frequency'], source: row['source'], observations });
  }
  const debt = data['debt'] as Record<string, unknown>;
  if (typeof debt['unit'] !== 'string' || typeof debt['date'] !== 'string' || (debt['date'] !== '' && !validDate(debt['date'])) || typeof debt['source'] !== 'string' ||
    (debt['value'] != null && (typeof debt['value'] !== 'number' || !Number.isFinite(debt['value'])))) return null;
  return { source: data['source'], example: false, series, debt: { value: typeof debt['value'] === 'number' ? debt['value'] : null, unit: debt['unit'], date: debt['date'] } };
}

function validDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
}

export function alignedSpread(sbn: MonetaryObservation[], ust: MonetaryObservation[]): MonetaryObservation | null {
  const other = new Map(normalizeObservations(ust).map(row => [row.date, row.value]));
  const aligned = normalizeObservations(sbn).filter(row => row.value !== null && other.get(row.date) != null);
  const last = aligned.at(-1);
  return last ? { date: last.date, value: Math.round((last.value! - other.get(last.date)!) * 10000) / 100 } : null;
}
export { displayDate, displayNumber, normalizeObservations };
