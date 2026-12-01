export interface GrowthObservation { period: string; yoy: number | null; }
export interface ExpenditureComponent { label: string; yoy: number | null; }
export interface GrowthData {
  source: string;
  example: boolean;
  observations: GrowthObservation[];
  expenditure: { period: string; components: ExpenditureComponent[] } | null;
}
export type GrowthState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'unavailable' | 'stale';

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
