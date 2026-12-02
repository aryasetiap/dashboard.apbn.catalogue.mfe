import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, finalize, map, of, tap } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import {
  PkbFilterState,
  PkbStats,
  KendaraanAktifPerGolongan,
  RevenuePkbPerDaerah,
  RevenuePerGolongan,
  RevenuePotensiPerGolongan,
  RevenuePotensiPerGolonganResponse,
  RevenuePotensiPerTahun,
  ProvinsiOption,
  PemdaOption,
  TanggalTarikOption,
  TrenBulanan,
  TrenBulananChart,
  TrenBulananChartV2,
  KepatuhanData,
  PaginatedResponse,
  GolonganKendaraan,
  GOLONGAN_LABELS,
  MonitoringGrowth,
  KomparasiKepatuhan,
  RincianKepatuhan,
} from '../models/catalogue.model';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  errors?: unknown;
}

interface RevenueClassRow {
  jenisKendaraan: string;
  realisasiPkb: number | null;
  realisasiOpsenPkb: number | null;
  potensiPkb: number | null;
  potensiOpsenPkb: number | null;
  taxGapPkbOpsen: number | null;
  taxEffort: number | null;
}

interface RevenueClassResponse {
  table: RevenueClassRow[];
  potensiPkb: number | null;
  realisasiPkb: number | null;
  taxGap: number | null;
  taxEffort: number | null;
}

interface RevenueAreaRow {
  levelWilayah: 'Provinsi' | 'Kota/Kabupaten';
  daerah: string;
  realisasiPkb: number | null;
  realisasiOpsenPkb: number | null;
  potensiPkb: number | null;
  potensiOpsenPkb: number | null;
  potensiTotal: number | null;
  taxGapPkbOpsen: number | null;
  taxGapPkb: number | null;
  taxGapOpsenPkb: number | null;
  taxEffort: number | null;
  jmlLunas: number | null;
  jmlKendaraanBaru: number | null;
  jmlBelumLunas: number | null;
  unitRevenue: number | null;
}

interface RevenueAreaResponse {
  provinsi: RevenueAreaRow[];
  kabupatenKota: RevenueAreaRow[];
}

interface VehicleChartResponse {
  series?: { name?: string; value?: number; Name?: string; Value?: number }[];
  Series?: { name?: string; value?: number; Name?: string; Value?: number }[];
}

type VehicleChartPayload = VehicleChartResponse | { data?: VehicleChartResponse } | { Data?: VehicleChartResponse } | { name?: string; value?: number }[];

type MonthlyChartResponse = TrenBulananChart;

interface ComplianceRow {
  tahun: string;
  lunas: number | null;
  belumLunas: number | null;
  percentLunas: number | null;
}

interface GrowthRow {
  kategori: string;
  tahunAwal: number | null;
  tahunAkhir: number | null;
  growth: number | null;
}

interface ComparisonRow {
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

interface RevenuePotensiGolonganBreakdownRow {
  tahun: number;
  tipe: string | null;
  realisasiPkb: number;
  realisasiOpsenPkb: number;
  totalRealisasi: number | null;
  potensiPkb: number;
  potensiOpsenPkb: number;
  taxGapPkbOpsen: number;
  taxEffort: number;
  jmlLunas: number;
  jmlKendaraanBaru: number;
  jmlBelumLunas: number;
  taxGapPkb: number;
  taxGapOpsenPkb: number;
  potensiTotal: number;
  unitRevenue: number | null;
  pengali: number | null;
}

interface RevenuePotensiGolonganApiRow {
  jenisKendaraan: string;
  tipe: string | null;
  realisasiPkb: number;
  realisasiOpsenPkb: number;
  totalRealisasi: number | null;
  potensiPkb: number;
  potensiOpsenPkb: number;
  taxGapPkbOpsen: number;
  taxEffort: number;
  jmlLunas: number;
  jmlKendaraanBaru: number;
  jmlBelumLunas: number;
  taxGapPkb: number;
  taxGapOpsenPkb: number;
  potensiTotal: number;
  unitRevenue: number | null;
  pengali: number | null;
  breakdown?: RevenuePotensiGolonganBreakdownRow[]; // Yearly breakdown data (2020-2026)
}

interface RevenuePotensiGolonganApiResponse {
  table: RevenuePotensiGolonganApiRow[];
  potensiPkb: number;
  realisasiPkb: number;
  taxGap: number;
  taxEffort: number;
}

/** Calls and adapts the dashboard catalogue API. */
@Injectable({ providedIn: 'root' })
export class CatalogueService {
  private readonly http = inject(HttpClient);
  /** Getter, not a field: do not re-freeze what environment.apiUrl resolves lazily. */
  private get apiUrl(): string {
    return (environment.apiUrl || '/api').replace(/\/+$/, '');
  }

  readonly isLoading = signal(false);
  readonly isLoadingStats = signal(false);
  readonly isLoadingRevenue = signal(false);

  private unwrap<T>(response: ApiResponse<T> | T): T {
    if (response && typeof response === 'object' && 'success' in response && 'data' in response) {
      const wrapped = response as ApiResponse<T>;
      if (!wrapped.success) {
        throw new Error(wrapped.message || 'Backend API request failed');
      }
      if (wrapped.data === null || wrapped.data === undefined) {
        throw new Error(wrapped.message || 'Backend API returned no data');
      }
      return wrapped.data;
    }
    return response as T;
  }

  private data<T>(request: Observable<ApiResponse<T> | T>): Observable<T> {
    return request.pipe(map(response => this.unwrap(response)));
  }

  private params(filter: Partial<PkbFilterState>, includeYears = true): HttpParams {
    let params = new HttpParams();
    const append = (key: string, value: string | number | null | undefined) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    };

    append('tanggalTarik', filter.tanggalTarik);
    append('tahunData', filter.tahunData);
    append('provinsi', filter.provinsi);
    append('pemda', filter.pemda);
    if (includeYears) {
      append('tahunAwal', filter.tahunAwal);
      append('tahunAkhir', filter.tahunAkhir);
    }
    if (filter.bulan !== null && filter.bulan !== undefined) {
      const bulanArray = Array.isArray(filter.bulan) ? filter.bulan : [filter.bulan];
      for (const b of bulanArray) {
        params = params.append('bulan', String(b));
      }
    }
    return params;
  }

  getTanggalTarikOptions(): Observable<TanggalTarikOption[]> {
    return this.data(this.http.get<string[] | ApiResponse<string[]>>(`${this.apiUrl}/master/get-tanggal-tarik`)).pipe(
      map(values => values.map(value => ({ value, label: value }))),
    );
  }

  getTahunDataOptions(): Observable<number[]> {
    return this.data(this.http.get<number[] | ApiResponse<number[]>>(`${this.apiUrl}/master/get-tahun-data`));
  }

  getProvinsiOptions(): Observable<ProvinsiOption[]> {
    return this.data(this.http.get<ApiResponse<string[]>>(`${this.apiUrl}/master/provinsi`)).pipe(
      map(values => values.map(value => ({ value, label: value }))),
    );
  }

  getPemdaOptions(provinsi?: string): Observable<PemdaOption[]> {
    if (!provinsi) return new Observable(subscriber => subscriber.next([]));
    return this.data(this.http.get<ApiResponse<string[]>>(
      `${this.apiUrl}/master/kabupaten/${encodeURIComponent(provinsi)}`,
    )).pipe(map(values => values.map(value => ({ value, label: value }))));
  }

  getStats(filter: Partial<PkbFilterState>): Observable<PkbStats> {
    this.isLoadingStats.set(true);
    return this.data(this.http.get<ApiResponse<RevenueClassResponse>>(
      `${this.apiUrl}/potensi/revenue-potensi-pkb-per-golongan/table`,
      { params: this.params(filter, false) },
    )).pipe(
      map(result => ({
        potensiPkb: result.potensiPkb ?? 0,
        realisasiPkb: result.realisasiPkb ?? 0,
        taxGap: result.taxGap ?? 0,
        taxEffort: result.taxEffort ?? 0,
      })),
      finalize(() => this.isLoadingStats.set(false)),
    );
  }

  getKendaraanPerGolongan(filter: Partial<PkbFilterState>): Observable<KendaraanAktifPerGolongan[]> {
    return this.http.get<ApiResponse<VehicleChartPayload> | VehicleChartPayload>(
      `${this.apiUrl}/kepatuhan/kendaraan-aktif/chart`,
      { params: this.params(filter, false) },
    ).pipe(
      map(response => this.unwrap(response)),
      map(payload => {
        const raw = payload as any;
        const source: any = Array.isArray(raw)
          ? raw
          : (raw?.data && typeof raw.data === 'object' ? raw.data : (raw?.Data && typeof raw.Data === 'object' ? raw.Data : raw));
        const rows: any[] = Array.isArray(source)
          ? source
          : (source?.Series ?? source?.series ?? []);
        const normalized: Array<{ golongan: GolonganKendaraan; label: string; jumlahKendaraan: number }> = rows.map((item: any) => {
          const label = String(item.name ?? item.Name ?? '').trim();
          const value = Number(item.value ?? item.Value ?? 0);
          const golongan = label.split(' - ', 1)[0].trim() as GolonganKendaraan;
          return { golongan, label: label || GOLONGAN_LABELS[golongan] || golongan, jumlahKendaraan: Number.isFinite(value) ? Math.max(0, value) : 0 };
        }).filter((item: { label: string; golongan: GolonganKendaraan }) => item.label && item.golongan);
        const order: GolonganKendaraan[] = ['A', 'B', 'C1', 'C2', 'DP', 'DU', 'EP', 'EU', 'F'];
        normalized.sort((a: { golongan: GolonganKendaraan }, b: { golongan: GolonganKendaraan }) => order.indexOf(a.golongan) - order.indexOf(b.golongan));
        const total = normalized.reduce((sum: number, item: { jumlahKendaraan: number }) => sum + item.jumlahKendaraan, 0);
        return normalized.map((item: { golongan: GolonganKendaraan; label: string; jumlahKendaraan: number }) => ({ ...item, persentase: total ? (item.jumlahKendaraan / total) * 100 : 0 }));
      }),
    );
  }

  getRevenuePerGolongan(filter: Partial<PkbFilterState>): Observable<RevenuePerGolongan[]> {
    return this.data(this.http.get<ApiResponse<RevenueClassResponse>>(
      `${this.apiUrl}/potensi/revenue-potensi-pkb-per-golongan/table`,
      { params: this.params(filter, false) },
    )).pipe(
      map(result => result.table
        .filter(row => row.jenisKendaraan !== 'Total')
        .map(row => ({
          golongan: row.jenisKendaraan as GolonganKendaraan,
          golonganLabel: GOLONGAN_LABELS[row.jenisKendaraan as GolonganKendaraan] || row.jenisKendaraan,
          potensiPkb: (row.potensiPkb ?? 0) + (row.potensiOpsenPkb ?? 0),
          realisasiPkb: (row.realisasiPkb ?? 0) + (row.realisasiOpsenPkb ?? 0),
          taxGap: row.taxGapPkbOpsen ?? 0,
          taxEffort: row.taxEffort ?? 0,
        }))),
    );
  }

  // Cache for revenue per daerah to avoid re-fetching when only levelWilayah changes
  private revenuePerDaerahCache = new Map<string, RevenueAreaResponse>();

  getRevenuePerDaerah(
    filter: Partial<PkbFilterState>,
    page = 1,
    pageSize = 10,
  ): Observable<PaginatedResponse<RevenuePkbPerDaerah>> {
    this.isLoadingRevenue.set(true);
    
    // Create cache key from filter (excluding levelWilayah since we filter client-side)
    const { levelWilayah, ...cacheKeyFilter } = filter;
    const cacheKey = JSON.stringify(cacheKeyFilter);
    
    // Check cache first
    const cached = this.revenuePerDaerahCache.get(cacheKey);
    
    const dataObservable = cached 
      ? of(cached)
      : this.data(this.http.get<ApiResponse<RevenueAreaResponse>>(
          `${this.apiUrl}/potensi/revenue-potensi-pkb-per-daerah/table`,
          { params: this.params(filter, false) },
        )).pipe(
          tap(result => this.revenuePerDaerahCache.set(cacheKey, result))
        );
    
    return dataObservable.pipe(
      map(result => {
        const allRows = [...result.provinsi, ...result.kabupatenKota]
          .filter(row => !levelWilayah || row.levelWilayah.toLowerCase().startsWith(levelWilayah === 'provinsi' ? 'prov' : 'kota'))
          .map(row => {
            return {
              levelWilayah: row.levelWilayah,
              kdDaerah: `${row.levelWilayah}:${row.daerah}`,
              namaDaerah: row.daerah,
              realisasiPkb: row.realisasiPkb ?? 0,
              realisasiOpsenPkb: row.realisasiOpsenPkb ?? 0,
              jumlahKendaraanBaru: row.jmlKendaraanBaru ?? 0,
              jumlahLunas: row.jmlLunas ?? 0,
              jumlahBelumLunas: row.jmlBelumLunas ?? 0,
              unitRevenue: row.unitRevenue ?? 0,
              taxGapPkbOpsen: row.taxGapPkbOpsen ?? 0,
              taxGapPkb: row.taxGapPkb ?? 0,
              taxGapOpsenPkb: row.taxGapOpsenPkb ?? 0,
              potensiPkb: row.potensiPkb ?? 0,
              potensiOpsenPkb: row.potensiOpsenPkb ?? 0,
              potensiTotal: row.potensiTotal ?? 0,
              taxEffort: row.taxEffort ?? 0,
            };
          });
        const start = (page - 1) * pageSize;
        const data = allRows.slice(start, start + pageSize);
        return { data, total: allRows.length, page, pageSize, totalPages: Math.ceil(allRows.length / pageSize) };
      }),
      finalize(() => this.isLoadingRevenue.set(false)),
    );
  }

  getKepatuhanData(filter: Partial<PkbFilterState>): Observable<KepatuhanData[]> {
    return this.data(this.http.get<ApiResponse<ComplianceRow[]>>(
      `${this.apiUrl}/kepatuhan/rincian-kepatuhan/chart`,
      { params: this.params(filter) },
    )).pipe(map(rows => rows.map(row => ({
      periode: row.tahun,
      jumlahWajibPajak: (row.lunas ?? 0) + (row.belumLunas ?? 0),
      jumlahPatuh: row.lunas ?? 0,
      jumlahTidakPatuh: row.belumLunas ?? 0,
      tingkatKepatuhan: row.percentLunas ?? 0,
    }))));
  }

  getTrenBulananChart(filter: Partial<PkbFilterState>): Observable<TrenBulananChart> {
    return this.http.get<TrenBulananChartV2>(
      `${this.apiUrl}/kepatuhan/tren-bulanan-per-tahun-v2/chart`,
      { params: this.params(filter) },
    ).pipe(
      map(v2Data => this.transformV2ToChart(v2Data))
    );
  }

  private transformV2ToChart(v2: TrenBulananChartV2): TrenBulananChart {
    const series: TrenBulananChart['series'] = [];
    const years = Object.keys(v2.lunas || {}).sort((a, b) => a.localeCompare(b));

    // For each year, create series for each category
    // Order: Lunas (bottom), Belum Lunas, Kendaraan Baru (top) - to match reference
    years.forEach(year => {
      if (v2.lunas?.[year]) {
        series.push({
          name: 'Lunas',
          stack: year,
          data: v2.lunas[year],
          type: 'bar',
        });
      }
      if (v2.belumLunas?.[year]) {
        series.push({
          name: 'Belum Lunas',
          stack: year,
          data: v2.belumLunas[year],
          type: 'bar',
        });
      }
      if (v2.kendaraanBaru?.[year]) {
        series.push({
          name: 'Kendaraan Baru',
          stack: year,
          data: v2.kendaraanBaru[year],
          type: 'bar',
        });
      }
    });

    return { series };
  }

  getTrenBulanan(filter: Partial<PkbFilterState>): Observable<TrenBulanan[]> {
    return this.getTrenBulananChart(filter).pipe(
      map(result => result.series.flatMap(series => series.data.map((nilai, index) => ({
        bulan: index + 1,
        tahun: Number(series.stack),
        nilai,
        label: `${series.stack}-${String(index + 1).padStart(2, '0')}`,
      })))),
    );
  }

  getMonitoringGrowth(filter: Partial<PkbFilterState>): Observable<MonitoringGrowth[]> {
    return this.data(this.http.get<ApiResponse<MonitoringGrowth[]>>(
      `${this.apiUrl}/kepatuhan/monitoring-growth-riil/table`,
      { params: this.params(filter) },
    ));
  }

  getKomparasiKepatuhan(filter: Partial<PkbFilterState>): Observable<KomparasiKepatuhan[]> {
    return this.data(this.http.get<ApiResponse<KomparasiKepatuhan[]>>(
      `${this.apiUrl}/kepatuhan/komparasi-kepatuhan-2-tahun/table`,
      { params: this.params(filter) },
    ));
  }

  getRincianKepatuhan(filter: Partial<PkbFilterState>): Observable<RincianKepatuhan[]> {
    return this.data(this.http.get<ApiResponse<RincianKepatuhan[]>>(
      `${this.apiUrl}/kepatuhan/rincian-kepatuhan`,
      { params: this.params(filter) },
    ));
  }

  /**
   * Map API row to frontend model with breakdown data
   * The API response field names use 'jml' prefix, we need to map to 'jumlah' prefix
   * The API now returns breakdown array directly in each row
   */
  private mapApiRowToModelWithBreakdown(row: RevenuePotensiGolonganApiRow, tahunData?: number | null): RevenuePotensiPerGolongan {
    // Map breakdown array if it exists
    let yearlyBreakdown: RevenuePotensiPerTahun[] | undefined;
    if (row.breakdown && Array.isArray(row.breakdown)) {
      yearlyBreakdown = row.breakdown.map(breakdownRow => {
        return {
          tahun: breakdownRow.tahun,
          tipe: breakdownRow.tipe ?? null,
          realisasiPkb: breakdownRow.realisasiPkb ?? 0,
          realisasiOpsenPkb: breakdownRow.realisasiOpsenPkb ?? 0,
          totalRealisasi: breakdownRow.totalRealisasi
            ?? ((breakdownRow.realisasiPkb ?? 0) + (breakdownRow.realisasiOpsenPkb ?? 0)),
          jumlahKendaraanBaru: breakdownRow.jmlKendaraanBaru ?? 0,
          jumlahLunas: breakdownRow.jmlLunas ?? 0,
          jumlahBelumLunas: breakdownRow.jmlBelumLunas ?? 0,
          unitRevenue: breakdownRow.unitRevenue ?? 0,
          pengali: breakdownRow.pengali,
          taxGapPkbDanOpsen: breakdownRow.taxGapPkbOpsen ?? 0,
          taxGapPkb: breakdownRow.taxGapPkb ?? 0,
          taxGapOpsenPkb: breakdownRow.taxGapOpsenPkb ?? 0,
          potensiPkb: breakdownRow.potensiPkb ?? 0,
          potensiOpsenPkb: breakdownRow.potensiOpsenPkb ?? 0,
          potensi: breakdownRow.potensiTotal ?? ((breakdownRow.potensiPkb ?? 0) + (breakdownRow.potensiOpsenPkb ?? 0)),
          taxEffort: breakdownRow.taxEffort ?? null,
        };
      });
    }
    
    const mappedRow: RevenuePotensiPerGolongan = {
      jenisKendaraan: row.jenisKendaraan,
      tipe: row.tipe ?? null,
      realisasiPkb: row.realisasiPkb ?? 0,
      realisasiOpsenPkb: row.realisasiOpsenPkb ?? 0,
      totalRealisasi: row.totalRealisasi
        ?? ((row.realisasiPkb ?? 0) + (row.realisasiOpsenPkb ?? 0)),
      jumlahKendaraanBaru: row.jmlKendaraanBaru ?? 0,
      jumlahLunas: row.jmlLunas ?? 0,
      jumlahBelumLunas: row.jmlBelumLunas ?? 0,
      unitRevenue: row.unitRevenue ?? 0,
      pengali: row.pengali,
      taxGapPkbDanOpsen: row.taxGapPkbOpsen ?? 0,
      taxGapPkb: row.taxGapPkb ?? 0,
      taxGapOpsenPkb: row.taxGapOpsenPkb ?? 0,
      potensiPkb: row.potensiPkb ?? 0,
      potensiOpsenPkb: row.potensiOpsenPkb ?? 0,
      potensi: row.potensiTotal ?? ((row.potensiPkb ?? 0) + (row.potensiOpsenPkb ?? 0)),
      taxEffort: row.taxEffort ?? null,
      yearlyBreakdown, // Now populated directly from API response
    };
    
    return mappedRow;
  }

  /**
   * Get Revenue Potensi PKB per Golongan - Detailed Table
   * Maps API response to frontend model with yearly breakdown from API
   */
  getRevenuePotensiPerGolongan(filter: Partial<PkbFilterState>): Observable<RevenuePotensiPerGolonganResponse> {
    return this.data(this.http.get<ApiResponse<RevenuePotensiGolonganApiResponse>>(
      `${this.apiUrl}/potensi/revenue-potensi-pkb-per-golongan/table`,
      { params: this.params(filter, false) },
    )).pipe(
      map(response => {
        // Handle both response formats: direct array or wrapped in table
        const tableData = Array.isArray(response) ? response : response.table;
        
        // Map API response to frontend model with breakdown data
        const mappedData: RevenuePotensiPerGolongan[] = tableData
          .filter(row => row.jenisKendaraan !== 'Total')
          .map(row => this.mapApiRowToModelWithBreakdown(row, filter.tahunData));
        
        // Find Total row from API response
        const totalRow = tableData.find(row => row.jenisKendaraan === 'Total');
        const mappedTotal = totalRow ? this.mapApiRowToModelWithBreakdown(totalRow, filter.tahunData) : null;
        
        return { data: mappedData, total: mappedTotal };
      }),
    );
  }

  // Reference CRUD is intentionally unavailable until the backend exposes these endpoints.
  getUnitRevenueList(): Observable<never[]> {
    return new Observable(subscriber => subscriber.error(new Error('Unit Revenue API is not available in the backend')));
  }

  createUnitRevenue(_data?: unknown): Observable<never> {
    return new Observable(subscriber => subscriber.error(new Error('Unit Revenue API is not available in the backend')));
  }

  updateUnitRevenue(_id?: string, _data?: unknown): Observable<never> {
    return new Observable(subscriber => subscriber.error(new Error('Unit Revenue API is not available in the backend')));
  }

  deleteUnitRevenue(_id?: string): Observable<never> {
    return new Observable(subscriber => subscriber.error(new Error('Unit Revenue API is not available in the backend')));
  }

  getRasioPajakList(): Observable<never[]> {
    return new Observable(subscriber => subscriber.error(new Error('Rasio Pajak API is not available in the backend')));
  }

  createRasioPajak(_data?: unknown): Observable<never> {
    return new Observable(subscriber => subscriber.error(new Error('Rasio Pajak API is not available in the backend')));
  }

  updateRasioPajak(_id?: string, _data?: unknown): Observable<never> {
    return new Observable(subscriber => subscriber.error(new Error('Rasio Pajak API is not available in the backend')));
  }

  deleteRasioPajak(_id?: string): Observable<never> {
    return new Observable(subscriber => subscriber.error(new Error('Rasio Pajak API is not available in the backend')));
  }
}
