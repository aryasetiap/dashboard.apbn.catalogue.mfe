export interface SummaryIndicator { id: string; label: string; unit: string; value: number | null; period: string; source: string; description: string; change?: string; }
export interface SummaryData { example: boolean; indicators: SummaryIndicator[]; }
export type SummaryState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'stale' | 'unavailable';

export const SUMMARY_INDICATORS: SummaryIndicator[] = [
  { id: 'growth', label: 'PDB riil YoY', unit: '%', value: null, period: '—', source: '—', description: 'Pertumbuhan produk domestik bruto riil dibandingkan periode yang sama tahun sebelumnya.' },
  { id: 'inflation', label: 'Inflasi YoY', unit: '%', value: null, period: '—', source: '—', description: 'Perubahan indeks harga konsumen dibandingkan periode yang sama tahun sebelumnya.' },
  { id: 'rate', label: 'BI-Rate', unit: '%', value: null, period: '—', source: '—', description: 'Suku bunga kebijakan Bank Indonesia.' },
  { id: 'exchange', label: 'JISDOR USD/IDR', unit: 'Rp/USD', value: null, period: '—', source: '—', description: 'Kurs referensi rupiah terhadap dolar AS.' },
  { id: 'yield', label: 'Yield SBN 10Y', unit: '%', value: null, period: '—', source: '—', description: 'Imbal hasil surat berharga negara bertenor 10 tahun.' },
  { id: 'brent', label: 'Brent', unit: 'USD/barel', value: null, period: '—', source: '—', description: 'Benchmark minyak global bulanan; bukan ICP atau harga langsung.' },
];
export function summaryIndicators(data: SummaryData | null): SummaryIndicator[] {
  return SUMMARY_INDICATORS.map(base => {
    const item = data?.indicators.find(candidate => candidate.id === base.id);
    const value = item?.value;
    return item ? { ...base, ...item, value: typeof value === 'number' && Number.isFinite(value) ? value : null, change: typeof value === 'number' && Number.isFinite(value) ? item.change : undefined } : { ...base };
  });
}
export function summaryValue(value: number | null): string {
  return value === null ? '—' : new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value);
}
