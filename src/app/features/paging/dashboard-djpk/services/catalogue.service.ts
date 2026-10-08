import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, finalize, map } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import {
  PkbFilterState,
  PkbStats,
  KendaraanAktifPerGolongan,
  RevenuePkbPerDaerah,
  RevenuePerGolongan,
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

/** Calls and adapts the dashboard catalogue API. */
@Injectable({ providedIn: 'root' })
export class CatalogueService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = (environment.apiUrl || '/api').replace(/\/+$/, '');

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
          .map(row => ({
            levelWilayah: row.levelWilayah,
            kdDaerah: `${row.levelWilayah}:${row.daerah}`,
            namaDaerah: row.daerah,
            realisasiPkb: row.realisasiPkb ?? 0,
            realisasiOpsenPkb: row.realisasiOpsenPkb ?? 0,
            potensiPkb: row.potensiPkb ?? 0,
            potensiOpsenPkb: row.potensiOpsenPkb ?? 0,
            taxGapPkbOpsen: row.taxGapPkbOpsen ?? 0,
            taxEffort: row.taxEffort ?? 0,
          }));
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
      `${this.apiUrl}/kepatuhan/rincian-kepatuhan/chart`,
      { params: this.params(filter) },
    ));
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
