import { InflationData } from './inflasi.model';

export const inflationPreview: InflationData | null = {
  source: 'Data contoh untuk pengujian', example: true,
  observations: [
    { period: '2025-12', yoy: 2.7, mom: 0.2 }, { period: '2026-01', yoy: 2.5, mom: 0.1 },
    { period: '2026-02', yoy: 2.6, mom: 0.3 }, { period: '2026-03', yoy: 2.8, mom: 0.4 },
    { period: '2026-04', yoy: 2.9, mom: 0.2 }, { period: '2026-05', yoy: 2.8, mom: -0.1 },
    { period: '2026-06', yoy: 2.7, mom: 0.1 }, { period: '2026-07', yoy: 2.6, mom: 0.1 },
    { period: '2026-08', yoy: 2.5, mom: 0.2 }, { period: '2026-09', yoy: 2.4, mom: 0.1 },
    { period: '2026-10', yoy: 2.3, mom: -0.1 }, { period: '2026-11', yoy: 2.4, mom: 0.2 },
  ],
};
