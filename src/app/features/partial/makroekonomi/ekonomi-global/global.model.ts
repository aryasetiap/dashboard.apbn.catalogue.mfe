export type GlobalMetricId = 'growth' | 'gdp' | 'inflation' | 'unemployment' | 'current';
export type ObservationStatus = 'aktual' | 'estimasi' | 'proyeksi';
export interface GlobalObservation { country: string; year: number; metric: GlobalMetricId; value: number | null; unit: string; status: ObservationStatus; vintage: string; }
export interface GlobalData { source: string; example: boolean; observations: GlobalObservation[]; }
export type GlobalState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'stale' | 'unavailable';
export const GLOBAL_METRICS: { id: GlobalMetricId; label: string; unit: string }[] = [
  { id: 'growth', label: 'Pertumbuhan PDB riil', unit: '%' }, { id: 'gdp', label: 'PDB nominal', unit: 'miliar USD' },
  { id: 'inflation', label: 'Inflasi', unit: '%' }, { id: 'unemployment', label: 'Pengangguran', unit: '%' },
  { id: 'current', label: 'Transaksi berjalan', unit: '% PDB' },
];
export const GLOBAL_COUNTRIES = ['Indonesia', 'Tiongkok', 'Amerika Serikat'];
export function globalValue(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value);
}
export function validObservation(row: GlobalObservation, country: string, year: number, metric: GlobalMetricId): GlobalObservation | undefined {
  const definition = GLOBAL_METRICS.find(item => item.id === metric);
  if (row.country !== country || row.year !== year || row.metric !== metric || row.unit !== definition?.unit) return undefined;
  return { ...row, value: typeof row.value === 'number' && Number.isFinite(row.value) ? row.value : null };
}
