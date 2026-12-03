import { CommodityData, normalizeCommodity } from '../komoditas/komoditas.model';
import { InflationData, formatPeriod, normalizeObservations as normalizeInflation } from '../inflasi/inflasi.model';
import { MonetaryData, displayDate, normalizeObservations as normalizeMonetary } from '../moneter-kurs/moneter-kurs.model';
import { GrowthData, normalizeQuarters, quarterLabel } from '../pertumbuhan/pertumbuhan.model';

export interface SummaryIndicator { id: string; label: string; unit: string; value: number | null; period: string; source: string; description: string; change?: string; benchmark?: string; }
export interface SummaryData { example: boolean; indicators: SummaryIndicator[]; }
export type SummaryState = 'loading' | 'empty' | 'error' | 'partial';

export const SUMMARY_INDICATORS: SummaryIndicator[] = [
  { id: 'growth', label: 'PDB riil YoY', unit: '%', value: null, period: '—', source: 'Belum tersedia', description: 'Pertumbuhan produk domestik bruto riil dibandingkan periode yang sama tahun sebelumnya.' },
  { id: 'inflation', label: 'Inflasi YoY', unit: '%', value: null, period: '—', source: 'Belum tersedia', description: 'Perubahan indeks harga konsumen dibandingkan periode yang sama tahun sebelumnya.' },
  { id: 'rate', label: 'BI-Rate', unit: '%', value: null, period: '—', source: 'Belum tersedia', description: 'Suku bunga kebijakan Bank Indonesia.' },
  { id: 'exchange', label: 'JISDOR USD/IDR', unit: 'Rp/USD', value: null, period: '—', source: 'Belum tersedia', description: 'Kurs referensi rupiah terhadap dolar AS.' },
  { id: 'yield', label: 'Yield SBN 10Y', unit: '%', value: null, period: '—', source: 'Belum tersedia', description: 'Imbal hasil surat berharga negara bertenor 10 tahun.' },
  { id: 'brent', label: 'Brent', unit: 'USD/barel', value: null, period: '—', source: '—', description: 'Benchmark minyak global bulanan; bukan ICP atau harga langsung.' },
];
export function summaryIndicators(data: SummaryData | null): SummaryIndicator[] {
  return SUMMARY_INDICATORS.map(base => {
    const item = data?.indicators.find(candidate => candidate.id === base.id);
    const value = item?.value;
    return item ? { ...base, ...item, value: typeof value === 'number' && Number.isFinite(value) ? value : null, change: typeof value === 'number' && Number.isFinite(value) ? item.change : undefined } : { ...base };
  });
}

export function mapSummaryData(growth: GrowthData | null, inflation: InflationData | null, monetary: MonetaryData | null, commodities: CommodityData | null): SummaryData {
  const growthRows = normalizeQuarters(growth?.observations ?? []);
  const inflationRows = normalizeInflation(inflation?.observations ?? []);
  const rateRows = normalizeMonetary(monetary?.rate ?? []).filter(row => row.value !== null);
  const exchangeRows = normalizeMonetary(monetary?.exchange ?? []).filter(row => row.value !== null);
  const brentSeries = commodities?.series.find(series => series.id === 'brent');
  const brentRows = normalizeCommodity(brentSeries?.observations ?? []);
  const monthAdjacent = (previous: string, current: string) => {
    const [py, pm] = previous.split('-').map(Number), [cy, cm] = current.split('-').map(Number);
    return cy * 12 + cm - (py * 12 + pm) === 1;
  };
  const quarterAdjacent = (previous: string, current: string) => Number(current.slice(0, 4)) * 4 + Number(current.slice(-1)) - (Number(previous.slice(0, 4)) * 4 + Number(previous.slice(-1))) === 1;
  const make = (id: string, rows: { period: string; value: number | null }[], periodLabel: (period: string) => string, unit: string, source: string | undefined, changeUnit: string, adjacent: (previous: string, current: string) => boolean, benchmark?: string): SummaryIndicator => {
    const index = rows.map(row => row.value !== null).lastIndexOf(true);
    const latest = rows[index];
    const previous = index > 0 && rows[index - 1].value !== null && adjacent(rows[index - 1].period, latest?.period ?? '') ? rows[index - 1] : undefined;
    const delta = latest && previous ? latest.value! - previous.value! : null;
    const change = delta === null ? undefined : `${delta > 0 ? '+' : ''}${new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(delta)} ${changeUnit} dibanding ${periodLabel(previous!.period)}`;
    const base = SUMMARY_INDICATORS.find(item => item.id === id)!;
    return { ...base, unit, value: latest?.value ?? null, period: latest ? periodLabel(latest.period) : '—', source: latest ? source || 'Belum tersedia' : 'Belum tersedia', change, benchmark };
  };
  const valid = (rows: { period: string; value: number | null }[]) => rows.filter(row => row.value !== null);
  const indicators: SummaryIndicator[] = [
    make('growth', valid(growthRows.map(row => ({ period: row.period, value: row.yoy }))), quarterLabel, '%', growth?.source, 'pp', quarterAdjacent),
    make('inflation', valid(inflationRows.map(row => ({ period: row.period, value: row.yoy }))), formatPeriod, '%', inflation?.source, 'pp', monthAdjacent),
    make('rate', rateRows.map(row => ({ period: row.date, value: row.value })), displayDate, '%', monetary?.source, 'pp', () => true),
    make('exchange', exchangeRows.map(row => ({ period: row.date, value: row.value })), displayDate, 'Rp/USD', monetary?.source, 'Rp/USD', () => true),
    { ...SUMMARY_INDICATORS[4] },
    make('brent', valid(brentRows.map(row => ({ period: row.period, value: row.value }))), period => `${formatPeriod(period)} · bulanan`, 'USD/barel', brentSeries?.source ?? commodities?.source, 'USD/barel', monthAdjacent, brentSeries?.benchmark),
  ];
  if (indicators[5].benchmark) indicators[5].description = indicators[5].benchmark!;
  return { example: false, indicators };
}
export function summaryValue(value: number | null): string {
  return value === null ? '—' : new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value);
}
