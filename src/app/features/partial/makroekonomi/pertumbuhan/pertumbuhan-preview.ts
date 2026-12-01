import { GrowthData } from './pertumbuhan.model';

// Used only by the local preview entry and tests.
export const growthPreview: GrowthData = {
  source: 'Data contoh untuk pengujian', example: true,
  observations: [
    { period: '2024-Q4', yoy: 4.8 }, { period: '2025-Q1', yoy: 4.9 },
    { period: '2025-Q2', yoy: 5.1 }, { period: '2025-Q3', yoy: 5.0 },
    { period: '2025-Q4', yoy: 5.2 }, { period: '2026-Q1', yoy: 5.0 },
    { period: '2026-Q2', yoy: 5.1 }, { period: '2026-Q3', yoy: 5.3 },
  ],
  expenditure: { period: '2026-Q3', components: [
    { label: 'Konsumsi rumah tangga', yoy: 4.9 }, { label: 'Konsumsi pemerintah', yoy: 3.1 },
    { label: 'Investasi', yoy: 5.6 }, { label: 'Ekspor', yoy: 6.3 }, { label: 'Impor', yoy: 4.7 },
  ] },
};
