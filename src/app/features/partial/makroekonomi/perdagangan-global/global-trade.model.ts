import { MonetaryObservation } from '../moneter-kurs/moneter-kurs.model';

export type TradeFlow = 'ekspor' | 'impor';
export interface TradeComparison { year: number; flow: TradeFlow; hs: string; partner: string; commodity: string; value: number | null; }
export interface GlobalTradeData { example: boolean; volume: MonetaryObservation[]; comparisons: TradeComparison[]; context?: { exports: number; imports: number; tradePeriod: string; chinaGrowth: number; growthYear: number }; }
export type GlobalTradeState = 'loading' | 'ready' | 'empty' | 'error' | 'partial' | 'stale' | 'unavailable';

export function comparisonRows(rows: TradeComparison[], year: number, flow: TradeFlow, hs: string, code = 'Semua'): TradeComparison[] {
  return rows.filter(row => row.year === year && row.flow === flow && row.hs === hs && (code === 'Semua' || row.commodity.startsWith(`HS ${code} ·`)))
    .map(row => ({ ...row, value: typeof row.value === 'number' && Number.isFinite(row.value) ? row.value : null }));
}
