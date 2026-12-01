import { MonetaryData } from './moneter-kurs.model';

// Data contoh untuk preview, bukan observasi resmi.
export const monetaryPreview: MonetaryData = {
  source: 'Data contoh pengembangan', example: true,
  metrics: [
    { label: 'BI-Rate', value: 5.75, unit: '%', date: '2026-11-18' },
    { label: 'JISDOR', value: 15920, unit: 'Rp/USD', date: '2026-11-27' },
    { label: 'Cadangan devisa', value: 146.5, unit: 'miliar USD', date: '2026-10-31' },
  ],
  exchange: [15100, 15200, 15150, 15310, 15420, 15500, 15440, 15600, 15720, 15650, 15810, 15920].map((value, index) => ({ date: index === 0 ? '2025-12-25' : `2026-${String(index).padStart(2, '0')}-${index === 11 ? '27' : '25'}`, value })),
  rate: [5.5, 5.5, 5.5, 5.75, 5.75, 5.75, 5.75, 6, 6, 6, 5.75, 5.75].map((value, index) => ({ date: index === 0 ? '2025-12-18' : `2026-${String(index).padStart(2, '0')}-18`, value })),
  details: [
    { label: 'M1', value: 5400, unit: 'triliun Rp', date: '2026-10-31' },
    { label: 'M2', value: 9400, unit: 'triliun Rp', date: '2026-10-31' },
    { label: 'Kredit', value: 7800, unit: 'triliun Rp', date: '2026-10-31' },
    { label: 'Simpanan', value: 9200, unit: 'triliun Rp', date: '2026-10-31' },
    { label: 'Suku bunga deposito', value: 4.3, unit: '%', date: '2026-10-31' },
    { label: 'Suku bunga pinjaman', value: 8.9, unit: '%', date: '2026-10-31' },
  ],
};
