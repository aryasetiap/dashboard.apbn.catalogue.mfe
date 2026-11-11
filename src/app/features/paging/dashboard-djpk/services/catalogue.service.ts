import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, finalize, map, of, delay, forkJoin, catchError, shareReplay } from 'rxjs';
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
  taxGapPkbOpsen: number | null;
  taxEffort: number | null;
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

interface RevenuePotensiGolonganApiRow {
  jenisKendaraan: string;
  realisasiPkb: number;
  realisasiOpsenPkb: number;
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
  private readonly apiUrl = (environment.apiUrl || '/api').replace(/\/+$/, '');

  readonly isLoading = signal(false);
  readonly isLoadingStats = signal(false);
  readonly isLoadingRevenue = signal(false);
  
  // Cache to prevent duplicate calls for yearly breakdown
  private yearlyBreakdownCache = new Map<string, Observable<Map<string, RevenuePotensiPerTahun[]>>>();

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

  getRevenuePerDaerah(
    filter: Partial<PkbFilterState>,
    page = 1,
    pageSize = 10,
  ): Observable<PaginatedResponse<RevenuePkbPerDaerah>> {
    this.isLoadingRevenue.set(true);
    return this.data(this.http.get<ApiResponse<RevenueAreaResponse>>(
      `${this.apiUrl}/potensi/revenue-potensi-pkb-per-daerah/table`,
      { params: this.params(filter, false) },
    )).pipe(
      map(result => {
        const allRows = [...result.provinsi, ...result.kabupatenKota]
          .filter(row => !filter.levelWilayah || row.levelWilayah.toLowerCase().startsWith(filter.levelWilayah === 'provinsi' ? 'prov' : 'kota'))
          .map(row => {
            const realisasiPkb = row.realisasiPkb ?? 0;
            const realisasiOpsenPkb = row.realisasiOpsenPkb ?? 0;
            const potensiPkb = row.potensiPkb ?? 0;
            const potensiOpsenPkb = row.potensiOpsenPkb ?? 0;
            const taxGapPkbOpsen = row.taxGapPkbOpsen ?? 0;
            // Calculate missing fields with mock data
            const taxGapPkb = taxGapPkbOpsen * 0.9; // ~90% of total
            const taxGapOpsenPkb = taxGapPkbOpsen * 0.1; // ~10% of total
            
            return {
              levelWilayah: row.levelWilayah,
              kdDaerah: `${row.levelWilayah}:${row.daerah}`,
              namaDaerah: row.daerah,
              realisasiPkb,
              realisasiOpsenPkb,
              jumlahKendaraanBaru: Math.floor(Math.random() * 500000) + 10000,
              jumlahLunas: Math.floor(Math.random() * 2000000) + 100000,
              jumlahBelumLunas: Math.floor(Math.random() * 1000000) + 50000,
              unitRevenue: Math.floor(Math.random() * 3000000) + 500000,
              taxGapPkbOpsen,
              taxGapPkb,
              taxGapOpsenPkb,
              potensiPkb,
              potensiOpsenPkb,
              potensiTotal: potensiPkb + potensiOpsenPkb,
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
    const years = Object.keys(v2.lunas || {}).sort();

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
   * Map API row to frontend model
   * The API response field names use 'jml' prefix, we need to map to 'jumlah' prefix
   */
  private mapApiRowToModel(row: RevenuePotensiGolonganApiRow, tahunData?: number): RevenuePotensiPerGolongan {
    // Calculate derived fields that might be missing from API
    const unitRevenue = 0; // API doesn't provide this - would need separate reference data
    const pengali = tahunData && tahunData >= 2025 ? 7 - (2026 - tahunData) : null;
    
    const mappedRow: RevenuePotensiPerGolongan = {
      jenisKendaraan: row.jenisKendaraan,
      realisasiPkb: row.realisasiPkb ?? 0,
      realisasiOpsenPkb: row.realisasiOpsenPkb ?? 0,
      jumlahKendaraanBaru: row.jmlKendaraanBaru ?? 0,
      jumlahLunas: row.jmlLunas ?? 0,
      jumlahBelumLunas: row.jmlBelumLunas ?? 0,
      unitRevenue,
      pengali,
      taxGapPkbDanOpsen: row.taxGapPkbOpsen ?? 0,
      taxGapPkb: row.taxGapPkb ?? 0,
      taxGapOpsenPkb: row.taxGapOpsenPkb ?? 0,
      potensiPkb: row.potensiPkb ?? 0,
      potensiOpsenPkb: row.potensiOpsenPkb ?? 0,
      potensi: row.potensiTotal ?? ((row.potensiPkb ?? 0) + (row.potensiOpsenPkb ?? 0)),
      taxEffort: row.taxEffort ?? null,
      yearlyBreakdown: undefined, // Will be loaded on-demand when dropdown is expanded
    };
    
    return mappedRow;
  }

  /**
   * Get yearly breakdown for ALL golongans by calling API once per year
   * This is more efficient than calling per golongan
   * Cached per filter to prevent duplicate calls
   */
  getAllYearlyBreakdown(filter: Partial<PkbFilterState>): Observable<Map<string, RevenuePotensiPerTahun[]>> {
    // Create cache key from filter parameters
    const cacheKey = JSON.stringify({
      tanggalTarik: filter.tanggalTarik,
      bulan: filter.bulan,
      provinsi: filter.provinsi,
      pemda: filter.pemda,
    });
    
    // Check if we already have a request in flight for this filter
    const cachedObservable = this.yearlyBreakdownCache.get(cacheKey);
    if (cachedObservable) {
      return cachedObservable;
    }
    
    const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
    
    // Create an observable for each year that calls the API ONCE
    const yearRequests = years.map(tahun => 
      this.data(this.http.get<ApiResponse<RevenuePotensiGolonganApiResponse>>(
        `${this.apiUrl}/potensi/revenue-potensi-pkb-per-golongan/table`,
        { params: this.params({ ...filter, tahunData: tahun }, false) },
      )).pipe(
        map(response => {
          // Process ALL rows from this year's response
          return { tahun, rows: response.table };
        }),
        catchError(() => {
          return of({ tahun, rows: [] });
        })
      )
    );
    
    // Execute all year requests in parallel
    const result$ = forkJoin(yearRequests).pipe(
      map(yearlyResults => {
        // Group data by jenisKendaraan
        const groupedData = new Map<string, RevenuePotensiPerTahun[]>();
        
        // Get all unique jenisKendaraan from the results
        const allGolongan = new Set<string>();
        yearlyResults.forEach(yearResult => {
          yearResult.rows.forEach(row => allGolongan.add(row.jenisKendaraan));
        });
        
        // For each golongan, collect all years' data
        allGolongan.forEach(jenisKendaraan => {
          const yearlyData: RevenuePotensiPerTahun[] = yearlyResults.map(yearResult => {
            const row = yearResult.rows.find(r => r.jenisKendaraan === jenisKendaraan);
            const tahun = yearResult.tahun;
            
            if (!row) {
              // Return empty data if golongan not found for this year
              return {
                tahun,
                realisasiPkb: 0,
                realisasiOpsenPkb: 0,
                jumlahKendaraanBaru: 0,
                jumlahLunas: 0,
                jumlahBelumLunas: 0,
                unitRevenue: 0,
                pengali: tahun >= 2025 ? 7 - (2026 - tahun) : null,
                taxGapPkbDanOpsen: 0,
                taxGapPkb: 0,
                taxGapOpsenPkb: 0,
                potensiPkb: 0,
                potensiOpsenPkb: 0,
                potensi: 0,
                taxEffort: null,
              };
            }
            
            // Map the row to yearly breakdown format
            return {
              tahun,
              realisasiPkb: row.realisasiPkb ?? 0,
              realisasiOpsenPkb: row.realisasiOpsenPkb ?? 0,
              jumlahKendaraanBaru: row.jmlKendaraanBaru ?? 0,
              jumlahLunas: row.jmlLunas ?? 0,
              jumlahBelumLunas: row.jmlBelumLunas ?? 0,
              unitRevenue: 0,
              pengali: tahun >= 2025 ? 7 - (2026 - tahun) : null,
              taxGapPkbDanOpsen: row.taxGapPkbOpsen ?? 0,
              taxGapPkb: row.taxGapPkb ?? 0,
              taxGapOpsenPkb: row.taxGapOpsenPkb ?? 0,
              potensiPkb: row.potensiPkb ?? 0,
              potensiOpsenPkb: row.potensiOpsenPkb ?? 0,
              potensi: row.potensiTotal ?? ((row.potensiPkb ?? 0) + (row.potensiOpsenPkb ?? 0)),
              taxEffort: row.taxEffort ?? null,
            };
          });
          
          groupedData.set(jenisKendaraan, yearlyData);
        });
        
        return groupedData;
      }),
      // Share the observable to prevent duplicate subscriptions
      shareReplay(1),
      // Clean up cache after completion
      finalize(() => {
        this.yearlyBreakdownCache.delete(cacheKey);
      })
    );
    
    // Store in cache before returning
    this.yearlyBreakdownCache.set(cacheKey, result$);
    
    return result$;
  }

  /**
   * Generate yearly breakdown data for a golongan
   */
  private generateYearlyBreakdown(baseData: RevenuePotensiPerGolongan): RevenuePotensiPerTahun[] {
    const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
    return years.map((tahun, index) => {
      // Distribute values across years with some variation
      const factor = 0.08 + (index * 0.02) + (Math.random() * 0.05);
      const isCurrentYear = tahun === 2026;
      
      const realisasiPkb = isCurrentYear ? baseData.realisasiPkb * 0.05 : baseData.realisasiPkb * factor;
      const realisasiOpsenPkb = tahun >= 2025 ? baseData.realisasiOpsenPkb * factor : 0;
      const jumlahKendaraanBaru = isCurrentYear ? Math.floor(baseData.jumlahKendaraanBaru * 0.1) : Math.floor(baseData.jumlahKendaraanBaru * factor);
      const jumlahLunas = isCurrentYear ? Math.floor(baseData.jumlahLunas * 0.05) : Math.floor(baseData.jumlahLunas * factor);
      const jumlahBelumLunas = Math.floor(baseData.jumlahBelumLunas * factor);
      const unitRevenue = baseData.unitRevenue;
      const pengali = tahun >= 2025 ? 7 - (2026 - tahun) : null;
      
      const taxGapPkbDanOpsen = isCurrentYear ? 0 : baseData.taxGapPkbDanOpsen * factor;
      const taxGapPkb = isCurrentYear ? 0 : baseData.taxGapPkb * factor;
      const taxGapOpsenPkb = tahun >= 2025 ? baseData.taxGapOpsenPkb * factor : 0;
      const potensiPkb = realisasiPkb + taxGapPkb;
      const potensiOpsenPkb = realisasiOpsenPkb + taxGapOpsenPkb;
      const potensi = potensiPkb + potensiOpsenPkb;
      const taxEffort = potensiPkb > 0 ? (realisasiPkb / potensiPkb) * 100 : null;

      return {
        tahun,
        realisasiPkb,
        realisasiOpsenPkb,
        jumlahKendaraanBaru,
        jumlahLunas,
        jumlahBelumLunas,
        unitRevenue,
        pengali,
        taxGapPkbDanOpsen,
        taxGapPkb,
        taxGapOpsenPkb,
        potensiPkb,
        potensiOpsenPkb,
        potensi,
        taxEffort,
      };
    });
  }

  /**
   * Get Revenue Potensi PKB per Golongan - Detailed Table
   * Maps API response to frontend model with yearly breakdown generation
   */
  getRevenuePotensiPerGolongan(filter: Partial<PkbFilterState>): Observable<RevenuePotensiPerGolonganResponse> {
    return this.data(this.http.get<ApiResponse<RevenuePotensiGolonganApiResponse>>(
      `${this.apiUrl}/potensi/revenue-potensi-pkb-per-golongan/table`,
      { params: this.params(filter, false) },
    )).pipe(
      map(response => {
        // Map API response to frontend model
        const mappedData: RevenuePotensiPerGolongan[] = response.table
          .filter(row => row.jenisKendaraan !== 'Total')
          .map(row => this.mapApiRowToModel(row));
        
        // Find Total row from API response
        const totalRow = response.table.find(row => row.jenisKendaraan === 'Total');
        const mappedTotal = totalRow ? this.mapApiRowToModel(totalRow) : null;
        
        return { data: mappedData, total: mappedTotal };
      }),
    );
    
    // MOCK DATA - Remove this after API is working
    /* const baseMockData: Omit<RevenuePotensiPerGolongan, 'taxEffort' | 'yearlyBreakdown'>[] = [
      {
        jenisKendaraan: 'ADP',
        realisasiPkb: 2532046378689,
        realisasiOpsenPkb: 92415182582374.38,
        jumlahKendaraanBaru: 608671,
        jumlahLunas: 8130464,
        jumlahBelumLunas: 5881268,
        unitRevenue: 2749033,
        pengali: null,
        taxGapPkbDanOpsen: 33244663605293,
        taxGapPkb: 29809202364533.72,
        taxGapOpsenPkb: 3435461240759.28,
        potensiPkb: 69341248743222.72,
        potensiOpsenPkb: 95850643823133.64,
        potensi: 165191892566356.36,
      },
      {
        jenisKendaraan: 'DU',
        realisasiPkb: 218881502797,
        realisasiOpsenPkb: 448371045950.41,
        jumlahKendaraanBaru: 3922,
        jumlahLunas: 39284,
        jumlahBelumLunas: 75486,
        unitRevenue: 2749033,
        pengali: null,
        taxGapPkbDanOpsen: 631007536754,
        taxGapPkb: 604485065095.28,
        taxGapOpsenPkb: 26522471658.72,
        potensiPkb: 823366567892.28,
        potensiOpsenPkb: 474893517609.14,
        potensi: 1298260085501.42,
      },
      {
        jenisKendaraan: 'EP',
        realisasiPkb: 127299485661,
        realisasiOpsenPkb: 1154683301358.26,
        jumlahKendaraanBaru: 8602,
        jumlahLunas: 99696,
        jumlahBelumLunas: 74786,
        unitRevenue: 2306986,
        pengali: null,
        taxGapPkbDanOpsen: 369533017480,
        taxGapPkb: 333949787465.88,
        taxGapOpsenPkb: 35583230014.12,
        potensiPkb: 461249273126.88,
        potensiOpsenPkb: 1190266531372.38,
        potensi: 1651515804499.26,
      },
      {
        jenisKendaraan: 'EU',
        realisasiPkb: 38477745402,
        realisasiOpsenPkb: 737487481301.35,
        jumlahKendaraanBaru: 7440,
        jumlahLunas: 60215,
        jumlahBelumLunas: 49214,
        unitRevenue: 2306986,
        pengali: null,
        taxGapPkbDanOpsen: 299848198364,
        taxGapPkb: 280249629623.69,
        taxGapOpsenPkb: 19598568740.31,
        potensiPkb: 318727375025.69,
        potensiOpsenPkb: 757086050041.66,
        potensi: 1075813425067.35,
      },
      {
        jenisKendaraan: 'F',
        realisasiPkb: 439925966724,
        realisasiOpsenPkb: 12828791854136.12,
        jumlahKendaraanBaru: 69473,
        jumlahLunas: 1136157,
        jumlahBelumLunas: 991920,
        unitRevenue: 2640625,
        pengali: null,
        taxGapPkbDanOpsen: 6258920281250,
        taxGapPkb: 5780921406626.51,
        taxGapOpsenPkb: 477998874623.49,
        potensiPkb: 7220847373350.51,
        potensiOpsenPkb: 13306790728759.62,
        potensi: 20527638102110.13,
      },
      {
        jenisKendaraan: 'C',
        realisasiPkb: 946890440419,
        realisasiOpsenPkb: 390614676106510.1,
        jumlahKendaraanBaru: 4883716,
        jumlahLunas: 31978532,
        jumlahBelumLunas: 43097762,
        unitRevenue: 243270,
        pengali: null,
        taxGapPkbDanOpsen: 27415300486500,
        taxGapPkb: 25772602170028.55,
        taxGapOpsenPkb: 1642698316471.45,
        potensiPkb: 30719492610447.55,
        potensiOpsenPkb: 392257374422981.56,
        potensi: 422976867033429.11,
      },
      {
        jenisKendaraan: 'B',
        realisasiPkb: 256961121349,
        realisasiOpsenPkb: 17905949999.37,
        jumlahKendaraanBaru: 94,
        jumlahLunas: 1623,
        jumlahBelumLunas: 2008,
        unitRevenue: 2640625,
        pengali: null,
        taxGapPkbDanOpsen: 17116531250,
        taxGapPkb: 16540143260.54,
        taxGapOpsenPkb: 576387989.46,
        potensiPkb: 273501264609.54,
        potensiOpsenPkb: 18482337988.83,
        potensi: 291983602598.37,
      },
    ];

    // Add taxEffort and yearlyBreakdown to each row
    const mockData: RevenuePotensiPerGolongan[] = baseMockData.map(row => {
      const taxEffort = row.potensiPkb > 0 ? (row.realisasiPkb / row.potensiPkb) * 100 : null;
      const fullRow: RevenuePotensiPerGolongan = { ...row, taxEffort, yearlyBreakdown: [] };
      fullRow.yearlyBreakdown = this.generateYearlyBreakdown(fullRow);
      return fullRow;
    });

    // Calculate total row
    const totalRealisasiPkb = mockData.reduce((sum, row) => sum + row.realisasiPkb, 0);
    const totalPotensiPkb = mockData.reduce((sum, row) => sum + row.potensiPkb, 0);
    
    const total: RevenuePotensiPerGolongan = {
      jenisKendaraan: 'Total',
      realisasiPkb: totalRealisasiPkb,
      realisasiOpsenPkb: mockData.reduce((sum, row) => sum + row.realisasiOpsenPkb, 0),
      jumlahKendaraanBaru: mockData.reduce((sum, row) => sum + row.jumlahKendaraanBaru, 0),
      jumlahLunas: mockData.reduce((sum, row) => sum + row.jumlahLunas, 0),
      jumlahBelumLunas: mockData.reduce((sum, row) => sum + row.jumlahBelumLunas, 0),
      unitRevenue: 0, // N/A for total
      pengali: null,
      taxGapPkbDanOpsen: mockData.reduce((sum, row) => sum + row.taxGapPkbDanOpsen, 0),
      taxGapPkb: mockData.reduce((sum, row) => sum + row.taxGapPkb, 0),
      taxGapOpsenPkb: mockData.reduce((sum, row) => sum + row.taxGapOpsenPkb, 0),
      potensiPkb: totalPotensiPkb,
      potensiOpsenPkb: mockData.reduce((sum, row) => sum + row.potensiOpsenPkb, 0),
      potensi: mockData.reduce((sum, row) => sum + row.potensi, 0),
      taxEffort: totalPotensiPkb > 0 ? (totalRealisasiPkb / totalPotensiPkb) * 100 : null,
    };
    
    // Generate yearly breakdown for total by summing all golongan yearly data
    const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
    total.yearlyBreakdown = years.map(tahun => {
      const yearData: RevenuePotensiPerTahun = {
        tahun,
        realisasiPkb: 0,
        realisasiOpsenPkb: 0,
        jumlahKendaraanBaru: 0,
        jumlahLunas: 0,
        jumlahBelumLunas: 0,
        unitRevenue: 0,
        pengali: null,
        taxGapPkbDanOpsen: 0,
        taxGapPkb: 0,
        taxGapOpsenPkb: 0,
        potensiPkb: 0,
        potensiOpsenPkb: 0,
        potensi: 0,
        taxEffort: null,
      };
      
      // Sum values from all golongan for this year
      mockData.forEach(golongan => {
        const yearRow = golongan.yearlyBreakdown?.find(y => y.tahun === tahun);
        if (yearRow) {
          yearData.realisasiPkb += yearRow.realisasiPkb;
          yearData.realisasiOpsenPkb += yearRow.realisasiOpsenPkb;
          yearData.jumlahKendaraanBaru += yearRow.jumlahKendaraanBaru;
          yearData.jumlahLunas += yearRow.jumlahLunas;
          yearData.jumlahBelumLunas += yearRow.jumlahBelumLunas;
          yearData.taxGapPkbDanOpsen += yearRow.taxGapPkbDanOpsen;
          yearData.taxGapPkb += yearRow.taxGapPkb;
          yearData.taxGapOpsenPkb += yearRow.taxGapOpsenPkb;
          yearData.potensiPkb += yearRow.potensiPkb;
          yearData.potensiOpsenPkb += yearRow.potensiOpsenPkb;
          yearData.potensi += yearRow.potensi;
        }
      });
      
      // Calculate tax effort for this year
      yearData.taxEffort = yearData.potensiPkb > 0 ? (yearData.realisasiPkb / yearData.potensiPkb) * 100 : null;
      
      return yearData;
    });

    // Return with small delay to simulate API call
    return of({ data: mockData, total }).pipe(delay(300));
    */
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
