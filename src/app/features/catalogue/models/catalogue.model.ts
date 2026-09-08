/**
 * PKB (Pajak Kendaraan Bermotor) Data Models
 * Dashboard Potensi PKB - SIKD NG
 */

// ═══════════════════════════════════════════════════════════════════════════════
// FILTER OPTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export interface FilterOption {
  value: string;
  label: string;
}

export interface TanggalTarikOption {
  value: string; // Format: YYYY-MM-DD
  label: string;
}

export interface ProvinsiOption {
  value: string;
  label: string;
}

export interface PemdaOption {
  value: string;
  label: string;
}

export interface PkbFilterState {
  tanggalTarik: string | null;
  tahunData: number | null;
  provinsi: string | null;
  pemda: string | null;
  bulan: number[] | null;  // Changed to array for multi-select
  tahunAwal: number | null;
  tahunAkhir: number | null;
  levelWilayah: 'provinsi' | 'kabkota' | null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GOLONGAN KENDARAAN
// ═══════════════════════════════════════════════════════════════════════════════

export type GolonganKendaraan =
  | 'A'   // Kendaraan Khusus
  | 'B'   // Alat Berat/Besar
  | 'C1'  // Sepeda Motor 50-250cc
  | 'C2'  // Sepeda Motor >250cc
  | 'DP'  // Mobil Penumpang Pribadi
  | 'DU'  // Mobil Angkutan Umum s.d. 1600cc
  | 'EP'  // Bus & Microbus Bukan AU
  | 'EU'  // Bus & Microbus AU & >1600cc
  | 'F';  // Mobil Barang/Beban

export const GOLONGAN_LABELS: Record<GolonganKendaraan, string> = {
  'A': 'A - Kendaraan Khusus',
  'B': 'B - Alat Berat/Besar',
  'C1': 'C1 - Sepeda Motor 50-250cc',
  'C2': 'C2 - Sepeda Motor >250cc',
  'DP': 'DP - Mobil Penumpang Pribadi',
  'DU': 'DU - Mobil Angkutan Umum s.d. 1600cc',
  'EP': 'EP - Bus & Microbus Bukan AU',
  'EU': 'EU - Bus & Microbus AU & >1600cc',
  'F': 'F - Mobil Barang/Beban',
};

export const GOLONGAN_OPTIONS: FilterOption[] = Object.entries(GOLONGAN_LABELS).map(
  ([value, label]) => ({ value, label })
);

// ═══════════════════════════════════════════════════════════════════════════════
// STATS / SUMMARY DATA
// ═══════════════════════════════════════════════════════════════════════════════

export interface PkbStats {
  potensiPkb: number;
  realisasiPkb: number;
  taxGap: number;
  taxEffort: number; // Percentage
}

export interface KendaraanAktifPerGolongan {
  golongan: GolonganKendaraan;
  label: string;
  jumlahKendaraan: number;
  persentase: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// KEPATUHAN DATA
// ═══════════════════════════════════════════════════════════════════════════════

export interface KepatuhanData {
  periode: string;
  jumlahWajibPajak: number;
  jumlahPatuh: number;
  jumlahTidakPatuh: number;
  tingkatKepatuhan: number; // Percentage
}

export interface TrenBulanan {
  bulan: number;
  tahun: number;
  nilai: number;
  label: string;
}

export interface TrenBulananSeries {
  name: string;
  stack: string;
  data: number[];
  type?: string;
}

export interface TrenBulananChart {
  series: TrenBulananSeries[];
  xAxis?: { type?: string; data?: string[] };
  yAxis?: { type?: string };
}

// V2 format from backend
export interface TrenBulananChartV2 {
  tahunAwal: number;
  tahunAkhir: number;
  lunas: Record<string, number[]>;
  belumLunas: Record<string, number[]>;
  kendaraanBaru: Record<string, number[]>;
  belumJatuhTempo?: Record<string, number[]>;
}

export interface MonitoringGrowth {
  kategori: string;
  tahunAwal: number | null;
  tahunAkhir: number | null;
  growth: number | null;
}

export interface KomparasiKepatuhan {
  golongan: string;
  tipe: string;
  tahunAwal: number;
  patuhAwal: number | null;
  tidakPatuhAwal: number | null;
  persenPatuhAwal: number | null;
  patuhAkhir: number | null;
  tidakPatuhAkhir: number | null;
  persenPatuhAkhir: number | null;
}

export interface RincianKepatuhan {
  tahun: string;
  lunas: number;
  belumLunas: number;
  percentLunas: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// REVENUE DATA
// ═══════════════════════════════════════════════════════════════════════════════

export interface RevenuePkbPerDaerah {
  levelWilayah: 'Provinsi' | 'Kota/Kabupaten';
  kdDaerah: string;
  namaDaerah: string;
  realisasiPkb: number;
  realisasiOpsenPkb: number;
  potensiPkb: number;
  potensiOpsenPkb: number;
  taxGapPkbOpsen: number;
  taxEffort: number; // Percentage
}

export interface RevenuePerGolongan {
  golongan: GolonganKendaraan;
  golonganLabel: string;
  potensiPkb: number;
  realisasiPkb: number;
  taxGap: number;
  taxEffort: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// REFERENCE DATA - UNIT REVENUE
// ═══════════════════════════════════════════════════════════════════════════════

export interface UnitRevenue {
  id: string;
  golongan: GolonganKendaraan;
  tipe: string;
  tahun: number;
  unitRevenue: number;
  isAktif: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUnitRevenue {
  golongan: GolonganKendaraan;
  tahun: number;
  unitRevenue: number;
  isAktif: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════════
// REFERENCE DATA - RASIO PAJAK
// ═══════════════════════════════════════════════════════════════════════════════

export interface RasioPajak {
  id: string;
  tahun: number;
  porsiPkb: number;    // Percentage
  porsiOpsen: number;  // Percentage
  isAktif: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateRasioPajak {
  tahun: number;
  porsiPkb: number;
  porsiOpsen: number;
  isAktif: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════════
// API RESPONSES
// ═══════════════════════════════════════════════════════════════════════════════

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PkbDashboardResponse {
  stats: PkbStats;
  kendaraanPerGolongan: KendaraanAktifPerGolongan[];
  revenuePerDaerah: RevenuePkbPerDaerah[];
  lastUpdated: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHART DATA
// ═══════════════════════════════════════════════════════════════════════════════

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface LineChartSeries {
  name: string;
  data: { x: string; y: number }[];
  color?: string;
}

export interface BarChartData {
  categories: string[];
  series: { name: string; data: number[] }[];
}
