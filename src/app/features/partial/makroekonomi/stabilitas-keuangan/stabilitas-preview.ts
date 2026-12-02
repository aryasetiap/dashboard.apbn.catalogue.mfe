import { StabilityData } from './stabilitas.model';

const dates = ['2025-12-01', '2026-01-01', '2026-02-01', '2026-03-01', '2026-04-01', '2026-05-01', '2026-06-01', '2026-07-01', '2026-08-01', '2026-09-01', '2026-10-01', '2026-11-01'];
const rows = (values: (number | null)[]) => dates.map((date, index) => ({ date, value: values[Math.max(0, index - 6)] }));
export const stabilityPreview: StabilityData = { example: true, series: [
  { id: 'kredit', label: 'Kredit perbankan', unit: 'triliun rupiah', frequency: 'bulanan', scope: 'Perbankan Indonesia', source: 'BI · contoh', observations: rows([7600, 7620, 7650, 7680, 7700, 7740]) },
  { id: 'simpanan', label: 'Simpanan perbankan', unit: 'triliun rupiah', frequency: 'bulanan', scope: 'Perbankan Indonesia', source: 'BI · contoh', observations: rows([8400, 8430, 8450, 8500, 8540, 8580]) },
  { id: 'pinjaman', label: 'Suku bunga pinjaman', unit: '% per tahun', frequency: 'bulanan', scope: 'Perbankan Indonesia', source: 'BI · contoh', observations: rows([9.2, 9.2, 9.1, 9.1, 9, 9]) },
  { id: 'npl', label: 'NPL', unit: '%', frequency: 'bulanan', scope: 'Perbankan Indonesia · kredit bermasalah', source: 'OJK · contoh', observations: rows([2.5, 2.5, 2.45, 2.4, 2.4, 2.3]) },
  { id: 'car', label: 'CAR', unit: '%', frequency: 'bulanan', scope: 'Perbankan Indonesia · rasio kecukupan modal', source: 'OJK · contoh', observations: rows([26, 26.1, 26.2, 26.1, 26.3, 26.4]) },
  { id: 'aset', label: 'Aset perbankan', unit: 'triliun rupiah', frequency: 'bulanan', scope: 'Perbankan Indonesia', source: 'OJK · contoh', observations: rows([12100, 12150, 12200, 12240, 12300, 12350]) },
  { id: 'lps', label: 'Suku bunga penjaminan LPS', unit: '% per tahun', frequency: 'sesuai periode berlaku', scope: 'Simpanan rupiah bank umum · tanggal mulai berlaku', source: 'LPS · contoh', observations: [{ date: '2026-01-01', value: 4 }, { date: '2026-06-01', value: 3.75 }, { date: '2026-10-01', value: 3.5 }] },
  { id: 'asuransi', label: 'Aset asuransi', unit: 'triliun rupiah', frequency: 'bulanan', scope: 'Industri asuransi Indonesia', source: 'Data contoh', observations: rows([1120, 1125, 1130, 1136, 1142, 1150]) },
  { id: 'pensiun', label: 'Aset dana pensiun', unit: 'triliun rupiah', frequency: 'bulanan', scope: 'Dana pensiun Indonesia', source: 'Data contoh', observations: rows([380, 382, 385, 387, 390, 394]) },
  { id: 'jaminan', label: 'Simpanan dijamin', unit: 'triliun rupiah', frequency: 'bulanan', scope: 'Simpanan bank dalam cakupan penjaminan', source: 'Data contoh', observations: rows([4100, 4120, 4140, 4160, 4180, 4200]) },
  { id: 'kredit-pdb', label: 'Kredit terhadap PDB', unit: '% PDB', frequency: 'triwulanan', scope: 'Indonesia · perbandingan lintas negara', source: 'Data contoh', observations: [{ date: '2025-12-31', value: 35.1 }, { date: '2026-03-31', value: 35.3 }, { date: '2026-06-30', value: 35.5 }, { date: '2026-09-30', value: 35.8 }] },
] };
