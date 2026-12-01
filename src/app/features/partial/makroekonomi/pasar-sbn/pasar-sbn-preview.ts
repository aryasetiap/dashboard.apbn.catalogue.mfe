import { MarketData } from './pasar-sbn.model';

const dates = ['2026-11-13', '2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-30'];
const rows = (values: number[]) => values.map((value, index) => ({ date: dates[index], value }));
export const marketPreview: MarketData = {
  source: 'Data contoh W07 untuk pengembangan', example: true,
  series: [
    { id: 'sbn', label: 'Yield SBN 10Y', unit: '%', frequency: 'harian', observations: rows([6.7, 6.72, 6.75, 6.73, 6.71, 6.69, 6.7, 6.68, 6.69, 6.67, 6.68, 6.66]) },
    { id: 'ihsg', label: 'IHSG', unit: 'poin', frequency: 'harian', observations: rows([7000, 7010, 7020, 6990, 7000, 7020, 7040, 7030, 7050, 7040, 7060, 7070]) },
    { id: 'foreign', label: 'Kepemilikan asing SBN', unit: 'triliun Rp', frequency: 'bulanan', observations: [{ date: '2026-08-31', value: 850 }, { date: '2026-09-30', value: 855 }, { date: '2026-10-31', value: 860 }] },
    { id: 'ust', label: 'Yield UST 10Y', unit: '%', frequency: 'harian', observations: rows([4.1, 4.11, 4.12, 4.11, 4.1, 4.09, 4.1, 4.09, 4.08, 4.07, 4.08, 4.06]) },
  ],
  debt: { value: 9000, unit: 'triliun Rp', date: '2026-10-31' },
};
