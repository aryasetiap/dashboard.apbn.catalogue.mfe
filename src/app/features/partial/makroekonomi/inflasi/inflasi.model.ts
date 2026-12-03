export interface InflationObservation {
  period: string;
  yoy: number | null;
  mom: number | null;
}

export interface InflationData {
  source: string;
  observations: InflationObservation[];
  example: boolean;
}

export type InflationState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

export function normalizeObservations(items: InflationObservation[]): InflationObservation[] {
  const sorted = items.filter(item => /^\d{4}-(0[1-9]|1[0-2])$/.test(item.period))
    .map(item => ({ period: item.period, yoy: finite(item.yoy), mom: finite(item.mom) }))
    .sort((a, b) => a.period.localeCompare(b.period));
  const result: InflationObservation[] = [];
  for (const item of sorted) {
    const previous = result.at(-1);
    if (previous?.period === item.period) { result[result.length - 1] = item; continue; }
    if (previous) {
      const [year, month] = previous.period.split('-').map(Number);
      const [nextYear, nextMonth] = item.period.split('-').map(Number);
      const gap = (nextYear - year) * 12 + nextMonth - month;
      for (let offset = 1; offset < gap && gap <= 1200; offset++) {
        const index = year * 12 + month - 1 + offset;
        result.push({ period: `${Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2, '0')}`, yoy: null, mom: null });
      }
    }
    result.push(item);
  }
  return result;
}

function finite(value: number | null): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function formatPercent(value: number | null): string {
  return value === null ? '—' : `${new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}%`;
}

export function changePoints(current: number | null, previous: number | null): string {
  if (current === null || previous === null) return '—';
  const rounded = Math.round((current - previous) * 100) / 100;
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(rounded)} pp`;
}

export function formatPeriod(period: string): string {
  const [year, month] = period.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export function parseInflationResponse(value: unknown): InflationData | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (typeof data['source'] !== 'string' || !Array.isArray(data['observations'])) return null;
  const observations: InflationObservation[] = [];
  for (const item of data['observations']) {
    if (!item || typeof item !== 'object' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(item.period)) return null;
    observations.push({ period: item.period, yoy: finite(item.yoy), mom: finite(item.mom) });
  }
  return { source: data['source'], example: false, observations };
}
