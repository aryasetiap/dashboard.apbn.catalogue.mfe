import { inflationPreview } from '../inflasi/inflasi-preview';
import { formatPeriod, normalizeObservations } from '../inflasi/inflasi.model';
import { growthPreview } from '../pertumbuhan/pertumbuhan-preview';
import { quarterLabel, normalizeQuarters } from '../pertumbuhan/pertumbuhan.model';
import { monetaryPreview } from '../moneter-kurs/moneter-kurs-preview';
import { displayDate } from '../moneter-kurs/moneter-kurs.model';
import { commodityPreview } from '../komoditas/komoditas-preview';
import { normalizeCommodity } from '../komoditas/komoditas.model';
import { marketPreview } from '../pasar-sbn/pasar-sbn-preview';
import { SUMMARY_INDICATORS, SummaryData } from './ringkasan.model';

const growth = growthPreview.observations.at(-1);
const inflation = inflationPreview?.observations.at(-1);
const rate = monetaryPreview.metrics.find(item => item.label === 'BI-Rate');
const exchange = monetaryPreview.metrics.find(item => item.label === 'JISDOR');
const yieldRow = marketPreview.series.find(item => item.id === 'sbn')?.observations.at(-1);
const brent = commodityPreview.series.find(item => item.id === 'brent')?.observations.at(-1);
function change(current: number | null | undefined, previous: number | null | undefined, unit: string, period: string | undefined): string | undefined {
  if (current == null || previous == null || !Number.isFinite(current) || !Number.isFinite(previous) || !period) return undefined;
  const delta = Math.round((current - previous) * 100) / 100;
  return `${delta > 0 ? '+' : ''}${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(delta)} ${unit} dibanding ${period}`;
}
const growthRows = normalizeQuarters(growthPreview.observations);
const inflationRows = normalizeObservations(inflationPreview?.observations ?? []);
const brentRows = normalizeCommodity(commodityPreview.series.find(item => item.id === 'brent')?.observations ?? []);
const previousGrowth = growthRows.at(-2), previousInflation = inflationRows.at(-2), previousBrent = brentRows.at(-2);
const previousRate = monetaryPreview.rate.at(-2), previousExchange = monetaryPreview.exchange.at(-2);
const previousYield = marketPreview.series.find(item => item.id === 'sbn')?.observations.at(-2);
const values = [
  { value: growth?.yoy, period: growth && quarterLabel(growth.period), source: growthPreview.source, change: change(growth?.yoy, previousGrowth?.yoy, 'pp', previousGrowth && quarterLabel(previousGrowth.period)) },
  { value: inflation?.yoy, period: inflation && formatPeriod(inflation.period), source: inflationPreview?.source, change: change(inflation?.yoy, previousInflation?.yoy, 'pp', previousInflation && formatPeriod(previousInflation.period)) },
  { value: rate?.value, period: rate && displayDate(rate.date), source: monetaryPreview.source, change: rate?.date === monetaryPreview.rate.at(-1)?.date ? change(rate?.value, previousRate?.value, 'pp', previousRate && displayDate(previousRate.date)) : undefined },
  { value: exchange?.value, period: exchange && displayDate(exchange.date), source: monetaryPreview.source, change: exchange?.date === monetaryPreview.exchange.at(-1)?.date ? change(exchange?.value, previousExchange?.value, 'Rp/USD', previousExchange && displayDate(previousExchange.date)) : undefined },
  { value: yieldRow?.value, period: yieldRow && displayDate(yieldRow.date), source: marketPreview.source, change: change(yieldRow?.value, previousYield?.value, 'pp', previousYield && displayDate(previousYield.date)) },
  { value: brent?.value, period: brent && `${formatPeriod(brent.period)} · bulanan`, source: commodityPreview.source, change: change(brent?.value, previousBrent?.value, 'USD/barel', previousBrent && formatPeriod(previousBrent.period)) },
];
export const summaryPreview: SummaryData = { example: true, indicators: SUMMARY_INDICATORS.map((item, index) => ({
  ...item, value: values[index].value ?? null, period: values[index].period ?? '—', source: values[index].source ?? '—', change: values[index].change,
})) };
