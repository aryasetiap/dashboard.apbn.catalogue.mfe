export interface GrowthObservation { period: string; yoy: number | null; }
export interface ExpenditureComponent { label: string; yoy: number | null; }
export interface GrowthData {
  source: string;
  example: boolean;
  observations: GrowthObservation[];
  expenditure: { period: string; components: ExpenditureComponent[] } | null;
}
export type GrowthState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

export function parseGrowthResponse(value: unknown): GrowthData | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (typeof data['source'] !== 'string' || !Array.isArray(data['observations'])) return null;
  const observations: GrowthObservation[] = [];
  for (const row of data['observations']) {
    if (!row || typeof row !== 'object' || typeof row.period !== 'string') return null;
    observations.push({ period: row.period, yoy: typeof row.yoy === 'number' && Number.isFinite(row.yoy) ? row.yoy : null });
  }
  let expenditure: GrowthData['expenditure'] = null;
  if (data['expenditure'] != null) {
    const item = data['expenditure'] as Record<string, unknown>;
    if (typeof item['period'] !== 'string' || !Array.isArray(item['components'])) return null;
    const components: ExpenditureComponent[] = [];
    for (const row of item['components']) {
      if (!row || typeof row !== 'object' || typeof row.label !== 'string') return null;
      components.push({ label: row.label, yoy: typeof row.yoy === 'number' && Number.isFinite(row.yoy) ? row.yoy : null });
    }
    expenditure = { period: item['period'], components };
  }
  return { source: data['source'], example: false, observations, expenditure };
}

export function normalizeQuarters(items: GrowthObservation[]): GrowthObservation[] {
  const rows = items.filter(item => /^\d{4}-Q[1-4]$/.test(item.period))
    .map(item => ({ period: item.period, yoy: typeof item.yoy === 'number' && Number.isFinite(item.yoy) ? item.yoy : null }))
    .sort((a, b) => a.period.localeCompare(b.period));
  const result: GrowthObservation[] = [];
  for (const item of rows) {
    const previous = result.at(-1);
    if (previous?.period === item.period) { result[result.length - 1] = item; continue; }
    if (previous) {
      const start = Number(previous.period.slice(0, 4)) * 4 + Number(previous.period.slice(-1)) - 1;
      const end = Number(item.period.slice(0, 4)) * 4 + Number(item.period.slice(-1)) - 1;
      for (let i = start + 1; i < end && end - start <= 400; i++) {
        result.push({ period: `${Math.floor(i / 4)}-Q${i % 4 + 1}`, yoy: null });
      }
    }
    result.push(item);
  }
  return result;
}

export function quarterLabel(period: string): string {
  return `Triwulan ${period.slice(-1)} ${period.slice(0, 4)}`;
}
