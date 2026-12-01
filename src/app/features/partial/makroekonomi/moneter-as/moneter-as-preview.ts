import { UsData } from './moneter-as.model';
const monthlyDates = ['2025-12-01', '2026-01-01', '2026-02-01', '2026-03-01', '2026-04-01', '2026-05-01', '2026-06-01', '2026-07-01', '2026-08-01', '2026-09-01', '2026-10-01', '2026-11-01'];
const dailyDates = ['2025-12-01', '2026-01-01', '2026-02-02', '2026-03-02', '2026-04-01', '2026-05-01', '2026-06-01', '2026-07-01', '2026-08-03', '2026-09-01', '2026-10-01', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-30'];
const rows = (dates: string[], values: (number | null)[]) => dates.map((date, index) => ({ date, value: values[index] }));
export const usMonetaryPreview: UsData = { source: 'Data contoh W10 untuk pengembangan', example: true, series: [
  { id: 'fedfunds', label: 'FEDFUNDS · effective rate', unit: '%', frequency: 'bulanan', observations: rows(monthlyDates, [4.5, 4.5, 4.5, 4.4, 4.4, 4.3, 4.3, 4.2, 4.2, 4.1, 4.0, 3.9]) },
  { id: 'dgs10', label: 'UST 10Y', unit: '%', frequency: 'harian', observations: rows(dailyDates, [4.2, 4.21, 4.19, 4.18, 4.16, 4.15, 4.14, 4.12, 4.11, 4.12, 4.1, 4.1, 4.09, 4.08, 4.07, 4.05, 4.06]) },
  { id: 'dgs2', label: 'UST 2Y', unit: '%', frequency: 'harian', observations: rows(dailyDates, [4, 4.01, 3.99, 3.98, 3.96, 3.95, 3.94, 3.92, 3.91, 3.92, 3.9, 3.9, 3.92, 3.93, 4.08, 3.94, 3.95]) },
  { id: 'cpiaucsl', label: 'CPIAUCSL · indeks CPI musiman', unit: 'indeks', frequency: 'bulanan', observations: rows(monthlyDates, [315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326]) },
  { id: 'unrate', label: 'UNRATE · pengangguran', unit: '%', frequency: 'bulanan', observations: rows(monthlyDates, [3.9, 3.9, 4, 4, 4.1, 4.1, 4.1, 4.1, 4.2, 4.2, 4.3, 4.3]) },
  { id: 'dxy', label: 'Indeks dolar AS', unit: 'indeks', frequency: 'harian', observations: rows(dailyDates, [105.1, 105.3, 105.0, 104.8, 104.6, 104.7, 104.5, 104.4, 104.3, 104.5, 104.3, 104.2, 104.1, 103.9, 104.0, 103.8, 103.7]) },
] };
