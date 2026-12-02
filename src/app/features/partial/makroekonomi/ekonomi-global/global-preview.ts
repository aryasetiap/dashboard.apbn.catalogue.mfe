import { GLOBAL_COUNTRIES, GLOBAL_METRICS, GlobalData, ObservationStatus } from './global.model';

const values: (number | null)[][][] = [
  [[5.1, 1400, 2.5, 5.1, -0.4], [5.0, 1450, 2.6, 5.0, -0.3], [5.2, 1500, 2.7, 4.9, -0.2]],
  [[4.8, 18000, 0.7, 4.8, 1.5], [4.6, 18500, 1.0, 4.7, 1.4], [4.4, 19000, 1.2, 4.6, 1.3]],
  [[2.5, 28000, 2.7, 4.1, -3.0], [2.2, 29000, 2.4, 4.2, -2.9], [2.0, 30000, 2.2, 4.3, -2.8]],
];
const statuses: ObservationStatus[] = ['aktual', 'estimasi', 'proyeksi'];
export const globalPreview: GlobalData = {
  source: 'Data contoh W09 untuk pengembangan', example: true,
  observations: GLOBAL_COUNTRIES.flatMap((country, countryIndex) => [2024, 2025, 2026].flatMap((year, yearIndex) => GLOBAL_METRICS.map((metric, metricIndex) => ({
    country, year, metric: metric.id, value: values[countryIndex][yearIndex][metricIndex], unit: metric.unit, status: statuses[yearIndex], vintage: 'contoh 2026',
  })))),
};
