import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  PkbFilterState,
  PkbStats,
  KendaraanAktifPerGolongan,
  RevenuePkbPerDaerah,
  RevenuePerGolongan,
  UnitRevenue,
  RasioPajak,
  CreateUnitRevenue,
  CreateRasioPajak,
  ProvinsiOption,
  PemdaOption,
  TanggalTarikOption,
  TrenBulanan,
  KepatuhanData,
  PaginatedResponse,
  GOLONGAN_LABELS,
  GolonganKendaraan,
} from '../models/catalogue.model';

/**
 * Catalogue Service - handles all API calls for Dashboard Potensi PKB
 * 
 * In development mode, this service returns mock data.
 * In production, it calls the actual API endpoints.
 */
@Injectable({
  providedIn: 'root',
})
export class CatalogueService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl || '/api';

  // Loading states as signals
  readonly isLoading = signal(false);
  readonly isLoadingStats = signal(false);
  readonly isLoadingRevenue = signal(false);

  // ═══════════════════════════════════════════════════════════════════════════════
  // FILTER OPTIONS
  // ═══════════════════════════════════════════════════════════════════════════════

  getTanggalTarikOptions(): Observable<TanggalTarikOption[]> {
    // Mock data - replace with actual API call
    const mockData: TanggalTarikOption[] = [
      { value: '2026-07-31', label: '2026-07-31' },
      { value: '2026-06-30', label: '2026-06-30' },
      { value: '2026-05-31', label: '2026-05-31' },
      { value: '2026-04-30', label: '2026-04-30' },
      { value: '2026-03-31', label: '2026-03-31' },
      { value: '2025-05-31', label: '2025-05-31' },
      { value: '2025-04-30', label: '2025-04-30' },
      { value: '2025-03-31', label: '2025-03-31' },
    ];
    return of(mockData).pipe(delay(300));
  }

  getTahunDataOptions(): Observable<number[]> {
    const currentYear = new Date().getFullYear();
    return of([currentYear, currentYear - 1]).pipe(delay(100));
  }

  getProvinsiOptions(): Observable<ProvinsiOption[]> {
    // Mock data - replace with actual API call
    const mockData: ProvinsiOption[] = [
      { kdProvinsi: '11', namaProvinsi: 'ACEH' },
      { kdProvinsi: '12', namaProvinsi: 'SUMATERA UTARA' },
      { kdProvinsi: '13', namaProvinsi: 'SUMATERA BARAT' },
      { kdProvinsi: '14', namaProvinsi: 'RIAU' },
      { kdProvinsi: '15', namaProvinsi: 'JAMBI' },
      { kdProvinsi: '16', namaProvinsi: 'SUMATERA SELATAN' },
      { kdProvinsi: '17', namaProvinsi: 'BENGKULU' },
      { kdProvinsi: '18', namaProvinsi: 'LAMPUNG' },
      { kdProvinsi: '19', namaProvinsi: 'KEP. BANGKA BELITUNG' },
      { kdProvinsi: '21', namaProvinsi: 'KEP. RIAU' },
      { kdProvinsi: '31', namaProvinsi: 'DKI JAKARTA' },
      { kdProvinsi: '32', namaProvinsi: 'JAWA BARAT' },
      { kdProvinsi: '33', namaProvinsi: 'JAWA TENGAH' },
      { kdProvinsi: '34', namaProvinsi: 'D.I. YOGYAKARTA' },
      { kdProvinsi: '35', namaProvinsi: 'JAWA TIMUR' },
      { kdProvinsi: '36', namaProvinsi: 'BANTEN' },
      { kdProvinsi: '51', namaProvinsi: 'BALI' },
      { kdProvinsi: '52', namaProvinsi: 'NUSA TENGGARA BARAT' },
      { kdProvinsi: '53', namaProvinsi: 'NUSA TENGGARA TIMUR' },
      { kdProvinsi: '61', namaProvinsi: 'KALIMANTAN BARAT' },
      { kdProvinsi: '62', namaProvinsi: 'KALIMANTAN TENGAH' },
      { kdProvinsi: '63', namaProvinsi: 'KALIMANTAN SELATAN' },
      { kdProvinsi: '64', namaProvinsi: 'KALIMANTAN TIMUR' },
      { kdProvinsi: '65', namaProvinsi: 'KALIMANTAN UTARA' },
      { kdProvinsi: '71', namaProvinsi: 'SULAWESI UTARA' },
      { kdProvinsi: '72', namaProvinsi: 'SULAWESI TENGAH' },
      { kdProvinsi: '73', namaProvinsi: 'SULAWESI SELATAN' },
      { kdProvinsi: '74', namaProvinsi: 'SULAWESI TENGGARA' },
      { kdProvinsi: '75', namaProvinsi: 'GORONTALO' },
      { kdProvinsi: '76', namaProvinsi: 'SULAWESI BARAT' },
      { kdProvinsi: '81', namaProvinsi: 'MALUKU' },
      { kdProvinsi: '82', namaProvinsi: 'MALUKU UTARA' },
      { kdProvinsi: '91', namaProvinsi: 'PAPUA' },
      { kdProvinsi: '92', namaProvinsi: 'PAPUA BARAT' },
    ];
    return of(mockData).pipe(delay(300));
  }

  getPemdaOptions(kdProvinsi?: string): Observable<PemdaOption[]> {
    // Mock data - filter by provinsi if provided
    const allPemda: PemdaOption[] = [
      { kdPemda: '3201', namaPemda: 'KAB. BOGOR', kdProvinsi: '32' },
      { kdPemda: '3202', namaPemda: 'KAB. SUKABUMI', kdProvinsi: '32' },
      { kdPemda: '3203', namaPemda: 'KAB. CIANJUR', kdProvinsi: '32' },
      { kdPemda: '3204', namaPemda: 'KAB. BANDUNG', kdProvinsi: '32' },
      { kdPemda: '3205', namaPemda: 'KAB. GARUT', kdProvinsi: '32' },
      { kdPemda: '3271', namaPemda: 'KOTA BOGOR', kdProvinsi: '32' },
      { kdPemda: '3273', namaPemda: 'KOTA BANDUNG', kdProvinsi: '32' },
      { kdPemda: '3275', namaPemda: 'KOTA BEKASI', kdProvinsi: '32' },
      { kdPemda: '3276', namaPemda: 'KOTA DEPOK', kdProvinsi: '32' },
      { kdPemda: '3301', namaPemda: 'KAB. CILACAP', kdProvinsi: '33' },
      { kdPemda: '3302', namaPemda: 'KAB. BANYUMAS', kdProvinsi: '33' },
      { kdPemda: '3374', namaPemda: 'KOTA SEMARANG', kdProvinsi: '33' },
      { kdPemda: '3501', namaPemda: 'KAB. PACITAN', kdProvinsi: '35' },
      { kdPemda: '3502', namaPemda: 'KAB. PONOROGO', kdProvinsi: '35' },
      { kdPemda: '3578', namaPemda: 'KOTA SURABAYA', kdProvinsi: '35' },
      { kdPemda: '3171', namaPemda: 'KOTA ADM. JAKARTA PUSAT', kdProvinsi: '31' },
      { kdPemda: '3172', namaPemda: 'KOTA ADM. JAKARTA UTARA', kdProvinsi: '31' },
      { kdPemda: '3173', namaPemda: 'KOTA ADM. JAKARTA BARAT', kdProvinsi: '31' },
      { kdPemda: '3174', namaPemda: 'KOTA ADM. JAKARTA SELATAN', kdProvinsi: '31' },
      { kdPemda: '3175', namaPemda: 'KOTA ADM. JAKARTA TIMUR', kdProvinsi: '31' },
    ];

    const filtered = kdProvinsi
      ? allPemda.filter((p) => p.kdProvinsi === kdProvinsi)
      : allPemda;

    return of(filtered).pipe(delay(200));
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // DASHBOARD DATA
  // ═══════════════════════════════════════════════════════════════════════════════

  getStats(filter: Partial<PkbFilterState>): Observable<PkbStats> {
    this.isLoadingStats.set(true);

    // Mock data
    const mockStats: PkbStats = {
      potensiPkb: 125_450_000_000_000,
      realisasiPkb: 98_750_000_000_000,
      taxGap: 26_700_000_000_000,
      taxEffort: 78.72,
    };

    return of(mockStats).pipe(
      delay(500),
      map((data) => {
        this.isLoadingStats.set(false);
        return data;
      })
    );
  }

  getKendaraanPerGolongan(filter: Partial<PkbFilterState>): Observable<KendaraanAktifPerGolongan[]> {
    // Mock data
    const mockData: KendaraanAktifPerGolongan[] = [
      { golongan: 'C1', jumlahKendaraan: 85_000_000, persentase: 65.5 },
      { golongan: 'DP', jumlahKendaraan: 25_000_000, persentase: 19.2 },
      { golongan: 'F', jumlahKendaraan: 12_000_000, persentase: 9.2 },
      { golongan: 'C2', jumlahKendaraan: 4_500_000, persentase: 3.5 },
      { golongan: 'DU', jumlahKendaraan: 1_800_000, persentase: 1.4 },
      { golongan: 'EP', jumlahKendaraan: 800_000, persentase: 0.6 },
      { golongan: 'EU', jumlahKendaraan: 500_000, persentase: 0.4 },
      { golongan: 'B', jumlahKendaraan: 200_000, persentase: 0.15 },
      { golongan: 'A', jumlahKendaraan: 50_000, persentase: 0.05 },
    ];

    return of(mockData).pipe(delay(400));
  }

  getRevenuePerGolongan(filter: Partial<PkbFilterState>): Observable<RevenuePerGolongan[]> {
    const golongans: GolonganKendaraan[] = ['A', 'B', 'C1', 'C2', 'DP', 'DU', 'EP', 'EU', 'F'];
    
    const mockData: RevenuePerGolongan[] = golongans.map((g) => ({
      golongan: g,
      golonganLabel: GOLONGAN_LABELS[g],
      potensiPkb: Math.random() * 20_000_000_000_000,
      realisasiPkb: Math.random() * 15_000_000_000_000,
      taxGap: Math.random() * 5_000_000_000_000,
      taxEffort: 60 + Math.random() * 35,
    }));

    return of(mockData).pipe(delay(400));
  }

  getRevenuePerDaerah(
    filter: Partial<PkbFilterState>,
    page = 1,
    pageSize = 10
  ): Observable<PaginatedResponse<RevenuePkbPerDaerah>> {
    this.isLoadingRevenue.set(true);

    // Mock data
    const allData: RevenuePkbPerDaerah[] = [
      {
        levelWilayah: 'Provinsi',
        kdDaerah: '32',
        namaDaerah: 'JAWA BARAT',
        realisasiPkb: 12_500_000_000_000,
        realisasiOpsenPkb: 8_125_000_000_000,
        potensiPkb: 15_000_000_000_000,
        potensiOpsenPkb: 9_750_000_000_000,
        taxGapPkbOpsen: 4_125_000_000_000,
        taxEffort: 83.33,
      },
      {
        levelWilayah: 'Provinsi',
        kdDaerah: '33',
        namaDaerah: 'JAWA TENGAH',
        realisasiPkb: 8_750_000_000_000,
        realisasiOpsenPkb: 5_687_500_000_000,
        potensiPkb: 11_000_000_000_000,
        potensiOpsenPkb: 7_150_000_000_000,
        taxGapPkbOpsen: 3_712_500_000_000,
        taxEffort: 79.55,
      },
      {
        levelWilayah: 'Provinsi',
        kdDaerah: '35',
        namaDaerah: 'JAWA TIMUR',
        realisasiPkb: 10_200_000_000_000,
        realisasiOpsenPkb: 6_630_000_000_000,
        potensiPkb: 13_500_000_000_000,
        potensiOpsenPkb: 8_775_000_000_000,
        taxGapPkbOpsen: 5_445_000_000_000,
        taxEffort: 75.56,
      },
      {
        levelWilayah: 'Provinsi',
        kdDaerah: '31',
        namaDaerah: 'DKI JAKARTA',
        realisasiPkb: 15_800_000_000_000,
        realisasiOpsenPkb: 10_270_000_000_000,
        potensiPkb: 18_000_000_000_000,
        potensiOpsenPkb: 11_700_000_000_000,
        taxGapPkbOpsen: 3_630_000_000_000,
        taxEffort: 87.78,
      },
      {
        levelWilayah: 'Provinsi',
        kdDaerah: '36',
        namaDaerah: 'BANTEN',
        realisasiPkb: 5_600_000_000_000,
        realisasiOpsenPkb: 3_640_000_000_000,
        potensiPkb: 7_200_000_000_000,
        potensiOpsenPkb: 4_680_000_000_000,
        taxGapPkbOpsen: 2_640_000_000_000,
        taxEffort: 77.78,
      },
    ];

    const total = allData.length;
    const startIndex = (page - 1) * pageSize;
    const data = allData.slice(startIndex, startIndex + pageSize);

    return of({
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    }).pipe(
      delay(600),
      map((response) => {
        this.isLoadingRevenue.set(false);
        return response;
      })
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // KEPATUHAN DATA
  // ═══════════════════════════════════════════════════════════════════════════════

  getKepatuhanData(filter: Partial<PkbFilterState>): Observable<KepatuhanData[]> {
    const mockData: KepatuhanData[] = [
      { periode: '2026-01', jumlahWajibPajak: 100000, jumlahPatuh: 75000, jumlahTidakPatuh: 25000, tingkatKepatuhan: 75 },
      { periode: '2026-02', jumlahWajibPajak: 102000, jumlahPatuh: 78000, jumlahTidakPatuh: 24000, tingkatKepatuhan: 76.47 },
      { periode: '2026-03', jumlahWajibPajak: 105000, jumlahPatuh: 82000, jumlahTidakPatuh: 23000, tingkatKepatuhan: 78.1 },
    ];
    return of(mockData).pipe(delay(400));
  }

  getTrenBulanan(filter: Partial<PkbFilterState>): Observable<TrenBulanan[]> {
    const mockData: TrenBulanan[] = [];
    const tahun = filter.tahunData || 2026;
    
    for (let bulan = 1; bulan <= 12; bulan++) {
      mockData.push({
        bulan,
        tahun,
        nilai: 5_000_000_000_000 + Math.random() * 3_000_000_000_000,
        label: `${tahun}-${bulan.toString().padStart(2, '0')}`,
      });
    }
    return of(mockData).pipe(delay(400));
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // REFERENCE DATA - UNIT REVENUE
  // ═══════════════════════════════════════════════════════════════════════════════

  getUnitRevenueList(): Observable<UnitRevenue[]> {
    const mockData: UnitRevenue[] = [
      { id: '1', golongan: 'C1', tipe: 'Default', tahun: 2026, unitRevenue: 150000, isAktif: true },
      { id: '2', golongan: 'C1', tipe: 'Default', tahun: 2025, unitRevenue: 145000, isAktif: false },
      { id: '3', golongan: 'DP', tipe: 'Default', tahun: 2026, unitRevenue: 2500000, isAktif: true },
      { id: '4', golongan: 'F', tipe: 'Default', tahun: 2026, unitRevenue: 1800000, isAktif: true },
    ];
    return of(mockData).pipe(delay(300));
  }

  createUnitRevenue(data: CreateUnitRevenue): Observable<UnitRevenue> {
    const newItem: UnitRevenue = {
      id: Date.now().toString(),
      golongan: data.golongan,
      tipe: 'Default',
      tahun: data.tahun,
      unitRevenue: data.unitRevenue,
      isAktif: data.isAktif,
      createdAt: new Date().toISOString(),
    };
    return of(newItem).pipe(delay(500));
  }

  updateUnitRevenue(id: string, data: Partial<CreateUnitRevenue>): Observable<UnitRevenue> {
    const updated: UnitRevenue = {
      id,
      golongan: data.golongan || 'C1',
      tipe: 'Default',
      tahun: data.tahun || 2026,
      unitRevenue: data.unitRevenue || 0,
      isAktif: data.isAktif ?? false,
      updatedAt: new Date().toISOString(),
    };
    return of(updated).pipe(delay(500));
  }

  deleteUnitRevenue(id: string): Observable<void> {
    return of(undefined).pipe(delay(300));
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // REFERENCE DATA - RASIO PAJAK
  // ═══════════════════════════════════════════════════════════════════════════════

  getRasioPajakList(): Observable<RasioPajak[]> {
    const mockData: RasioPajak[] = [
      { id: '1', tahun: 2026, porsiPkb: 66, porsiOpsen: 34, isAktif: true },
      { id: '2', tahun: 2025, porsiPkb: 70, porsiOpsen: 30, isAktif: false },
    ];
    return of(mockData).pipe(delay(300));
  }

  createRasioPajak(data: CreateRasioPajak): Observable<RasioPajak> {
    const newItem: RasioPajak = {
      id: Date.now().toString(),
      tahun: data.tahun,
      porsiPkb: data.porsiPkb,
      porsiOpsen: data.porsiOpsen,
      isAktif: data.isAktif,
      createdAt: new Date().toISOString(),
    };
    return of(newItem).pipe(delay(500));
  }

  updateRasioPajak(id: string, data: Partial<CreateRasioPajak>): Observable<RasioPajak> {
    const updated: RasioPajak = {
      id,
      tahun: data.tahun || 2026,
      porsiPkb: data.porsiPkb || 0,
      porsiOpsen: data.porsiOpsen || 0,
      isAktif: data.isAktif ?? false,
      updatedAt: new Date().toISOString(),
    };
    return of(updated).pipe(delay(500));
  }

  deleteRasioPajak(id: string): Observable<void> {
    return of(undefined).pipe(delay(300));
  }
}
