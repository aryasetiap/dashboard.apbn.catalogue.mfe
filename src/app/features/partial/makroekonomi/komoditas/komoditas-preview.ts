import { CommodityData } from './komoditas.model';

const periods = ['2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
const observations = (values: number[]) => values.map((value, index) => ({ period: periods[index], value }));
export const commodityPreview: CommodityData = {
  source: 'Data contoh W06 untuk pengembangan', example: true,
  series: [
    { id: 'brent', label: 'Brent', benchmark: 'Brent · contoh', unit: 'USD/barel', frequency: 'bulanan', observations: observations([72, 73, 71, 74, 75, 73, 76, 77, 75, 74, 76, 78]) },
    { id: 'coal', label: 'Batu bara', benchmark: 'Benchmark contoh', unit: 'USD/ton', frequency: 'bulanan', observations: observations([115, 117, 116, 114, 113, 115, 117, 119, 118, 116, 115, 114]) },
    { id: 'cpo', label: 'CPO', benchmark: 'Benchmark contoh', unit: 'USD/ton', frequency: 'bulanan', observations: observations([920, 930, 925, 940, 950, 960, 955, 945, 940, 950, 955, 965]) },
    { id: 'nickel', label: 'Nikel', benchmark: 'Benchmark contoh', unit: 'USD/ton', frequency: 'bulanan', observations: observations([15200, 15300, 15100, 15000, 14900, 15100, 15200, 15300, 15100, 15000, 15200, 15400]) },
    { id: 'gold', label: 'Emas', benchmark: 'Benchmark contoh', unit: 'USD/troy ons', frequency: 'bulanan', observations: observations([2300, 2320, 2310, 2340, 2350, 2360, 2370, 2380, 2370, 2390, 2400, 2410]) },
    { id: 'gas', label: 'Gas alam', benchmark: 'Benchmark contoh', unit: 'USD/MMBtu', frequency: 'bulanan', observations: observations([2.8, 2.9, 2.7, 2.6, 2.8, 3.0, 3.1, 3.2, 3.0, 2.9, 3.1, 3.2]) },
  ],
};
