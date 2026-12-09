export interface PosturDetailRow {
  key: string;
  uraian: string;
  level: 'section' | 'group' | 'item';
  apbn: number | null;
  realisasi: number | null;
  percent: number | null;
  isPdb: boolean;
  catatan?: string | null;
}

export interface PosturData {
  tahunAnggaran: string;
  asOfDate: string;
  rows: PosturDetailRow[];
  warnings: string[];
}

const definitions: { key: string; uraian: string; level: PosturDetailRow['level']; isPdb?: boolean }[] = [
  { key: 'A_pendapatan_negara', uraian: 'A. Pendapatan Negara', level: 'section' },
  { key: 'i_penerimaan_perpajakan', uraian: 'Penerimaan Perpajakan', level: 'group' },
  { key: 'i_1_penerimaan_pajak', uraian: 'Penerimaan Pajak', level: 'item' },
  { key: 'i_2_kepabeanan_cukai', uraian: 'Kepabeanan & Cukai', level: 'item' },
  { key: 'ii_pnbp', uraian: 'PNBP', level: 'group' },
  { key: 'iii_penerimaan_hibah', uraian: 'Penerimaan Hibah', level: 'group' },
  { key: 'B_belanja_negara', uraian: 'B. Belanja Negara', level: 'section' },
  { key: 'I_belanja_pemerintah_pusat', uraian: 'Belanja Pemerintah Pusat', level: 'group' },
  { key: 'I_1_belanja_kl', uraian: 'Belanja K/L', level: 'item' },
  { key: 'I_2_belanja_non_kl', uraian: 'Belanja non-K/L', level: 'item' },
  { key: 'II_transfer_ke_daerah', uraian: 'Transfer ke Daerah', level: 'group' },
  { key: 'C_keseimbangan_primer', uraian: 'C. Keseimbangan Primer', level: 'section' },
  { key: 'D_surplus_defisit', uraian: 'D. Surplus / (Defisit)', level: 'section' },
  { key: 'D_pct_thd_pdb', uraian: '% terhadap PDB', level: 'group', isPdb: true },
];

const object = (value: unknown): Record<string, unknown> | null => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
const amount = (value: unknown): number | null => typeof value === 'number' && Number.isSafeInteger(value) ? value / 1_000_000_000_000 : null;
const number = (value: unknown): number | null => typeof value === 'number' && Number.isFinite(value) ? value : null;

function formatDate(value: unknown): string {
  if (typeof value !== 'string') throw new Error('Invalid date');
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new Error('Invalid date');
  const year = Number(match[1]); const month = Number(match[2]); const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) throw new Error('Invalid date');
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

export function parsePostur(response: unknown, expectedYear?: string): PosturData | null {
  const envelope = object(response);
  if (!envelope || envelope['status'] !== 'success' || typeof envelope['thang'] !== 'string' || !/^\d{4}$/.test(envelope['thang']) || (expectedYear && envelope['thang'] !== expectedYear)) throw new Error('Invalid response');
  const year = envelope['thang'];
  const asOfDate = formatDate(envelope['as_of']);
  const years = object(envelope['data']);
  if (!years) throw new Error('Invalid data');
  if (years[year] == null) return null;
  const entries = object(years[year]);
  if (!entries) throw new Error('Invalid data');
  if (!Object.keys(entries).length) return null;
  const rows = definitions.map(definition => {
    const item = object(entries[definition.key]);
    const convert = definition.isPdb ? number : amount;
    return { ...definition, isPdb: !!definition.isPdb, apbn: convert(item?.['apbn']), realisasi: convert(item?.['realisasi']), percent: number(item?.['pct_thd_apbn']) };
  });
  const warnings: string[] = [];
  const source = object(object(envelope['source'])?.[year]);
  if (source?.['pagu_excel_loaded'] === false || (Array.isArray(source?.['pagu_excel_missing_keys']) && source['pagu_excel_missing_keys'].length > 0)) warnings.push('Data pagu APBN belum lengkap.');
  if (object(envelope['cache'])?.['stale'] === true) warnings.push('Data yang ditampilkan mungkin belum terbaru.');
  return { tahunAnggaran: year, asOfDate, rows, warnings };
}

export function formatPostur(value: number | null, decimals = 1): string {
  if (value === null || !Number.isFinite(value)) return '—';
  const formatted = new Intl.NumberFormat('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(Math.abs(value));
  return value < 0 ? `(${formatted})` : formatted;
}

export function parsePosturSummary(value: unknown): PosturData {
  const snapshot = object(value);
  if (!snapshot || typeof snapshot['tahunAnggaran'] !== 'number' || !Number.isInteger(snapshot['tahunAnggaran'])) throw new Error('Invalid snapshot');
  const entries = [
    ['A_pendapatan_negara', 'Pendapatan Negara', 'pendapatanApbn', 'pendapatanRealisasi', 'pendapatanPersen', 'pendapatanCatatan'],
    ['B_belanja_negara', 'Belanja Negara', 'belanjaApbn', 'belanjaRealisasi', 'belanjaPersen', 'belanjaCatatan'],
    ['C_keseimbangan_primer', 'Keseimbangan primer', '', 'keseimbanganPrimer', '', 'keseimbanganCatatan'],
    ['D_surplus_defisit', 'Surplus / Defisit', '', 'surplusDefisit', '', 'defisitCatatan'],
    ['D_pct_thd_pdb', '% terhadap PDB', '', 'persenPdb', '', 'pdbCatatan'],
  ];
  const rows: PosturDetailRow[] = entries.map(([key, uraian, apbn, realisasi, persen, catatan]) => ({
    key, uraian, level: 'section', isPdb: key === 'D_pct_thd_pdb',
    apbn: number(snapshot[apbn]), realisasi: number(snapshot[realisasi]), percent: number(snapshot[persen]),
    catatan: typeof snapshot[catatan] === 'string' ? snapshot[catatan] as string : null,
  }));
  return { tahunAnggaran: String(snapshot['tahunAnggaran']), asOfDate: formatDate(snapshot['tanggal']), rows, warnings: [] };
}
