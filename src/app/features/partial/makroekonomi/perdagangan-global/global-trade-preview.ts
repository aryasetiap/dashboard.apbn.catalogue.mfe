import { GlobalTradeData, TradeComparison, TradeFlow } from './global-trade.model';
import { tradePreview } from '../perdagangan-indonesia/perdagangan-preview';
import { globalPreview } from '../ekonomi-global/global-preview';

const years = [2024, 2025];
const flows: TradeFlow[] = ['ekspor', 'impor'];
const comparisons: TradeComparison[] = years.flatMap(year => flows.flatMap(flow => ['HS 2017', 'HS 2022'].flatMap(hs => [
  { year, flow, hs, partner: 'Tiongkok', commodity: 'HS 85 · Mesin listrik', value: flow === 'ekspor' ? 12 : 15 },
  { year, flow, hs, partner: 'Jepang', commodity: 'HS 27 · Bahan bakar mineral', value: flow === 'ekspor' ? 9 : 11 },
  { year, flow, hs, partner: 'Amerika Serikat', commodity: 'HS 84 · Mesin mekanis', value: flow === 'ekspor' ? 7 : 6 },
])));
export const globalTradePreview: GlobalTradeData = {
  example: true,
  context: { exports: tradePreview.observations.at(-1)!.exports!, imports: tradePreview.observations.at(-1)!.imports!, tradePeriod: tradePreview.observations.at(-1)!.period, chinaGrowth: globalPreview.observations.find(row => row.country === 'Tiongkok' && row.year === 2025 && row.metric === 'growth')!.value!, growthYear: 2025 },
  volume: [
    ...[100, 100.2, 100.4, 100.8, 101.1, 101.4, 102, 102.3, 102.5, 102.8, 103, 103.5].map((value, index) => ({ date: `2024-${String(index + 1).padStart(2, '0')}-01`, value })),
    ...[104, 104.2, 104, 103.8, 103.5, 103.2, 103, 103.5, 104, 104.8, 105.4, 106].map((value, index) => ({ date: `2025-${String(index + 1).padStart(2, '0')}-01`, value })),
  ],
  comparisons,
};
