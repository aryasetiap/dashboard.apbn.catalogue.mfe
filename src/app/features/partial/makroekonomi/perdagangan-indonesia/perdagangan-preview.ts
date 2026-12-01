import { TradeData } from './perdagangan.model';

export const tradePreview: TradeData = {
  source: 'Data contoh W05 untuk pengembangan', example: true,
  observations: [
    { period: '2025-12', exports: 20.1, imports: 19.4 }, { period: '2026-01', exports: 20.5, imports: 19.7 },
    { period: '2026-02', exports: 21.1, imports: 20.1 }, { period: '2026-03', exports: 20.7, imports: 21.0 },
    { period: '2026-04', exports: 21.4, imports: 20.6 }, { period: '2026-05', exports: 22.0, imports: 20.8 },
    { period: '2026-06', exports: 21.6, imports: 21.2 }, { period: '2026-07', exports: 22.2, imports: 21.1 },
    { period: '2026-08', exports: 22.5, imports: 21.4 }, { period: '2026-09', exports: 22.1, imports: 21.6 },
    { period: '2026-10', exports: 22.8, imports: 21.9 }, { period: '2026-11', exports: 23.0, imports: 22.1 },
  ],
  details: [
    { label: 'Cadangan devisa', value: 146.5, unit: 'miliar USD', period: 'Oktober 2026' },
    { label: 'Transaksi berjalan', value: -1.2, unit: 'miliar USD', period: 'Triwulan III 2026' },
    { label: 'Transaksi berjalan terhadap PDB', value: -0.6, unit: '% PDB', period: '2025' },
  ],
};
