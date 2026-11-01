import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  KeuButtonComponent,
  KeuSelectComponent,
  KeuPaginationComponent,
  KeuProgressBarComponent,
} from '@danarakca/keu-ui';

import { CatalogueService } from '../services/catalogue.service';
import {
  PkbFilterState,
  PkbStats,
  RevenuePkbPerDaerah,
  RevenuePotensiPerGolongan,
  ProvinsiOption,
  PemdaOption,
  TanggalTarikOption,
  FilterOption,
} from '../models/catalogue.model';

@Component({
  selector: 'app-potensi',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    KeuButtonComponent,
    KeuSelectComponent,
    KeuPaginationComponent,
    KeuProgressBarComponent,
  ],
  templateUrl: './potensi.component.html',
  styleUrls: ['./potensi.component.scss'],
})
export class PotensiComponent implements OnInit {
  private readonly catalogueService = inject(CatalogueService);

  // ═══════════════════════════════════════════════════════════════════════════════
  // FILTER STATE
  // ═══════════════════════════════════════════════════════════════════════════════

  readonly filter = signal<PkbFilterState>({
    tanggalTarik: null,
    tahunData: null,
    provinsi: null,
    pemda: null,
    bulan: null,
    tahunAwal: 2025,
    tahunAkhir: new Date().getFullYear(),
    levelWilayah: null,
  });

  // Filter Options
  tanggalTarikOptions = signal<TanggalTarikOption[]>([]);
  tahunDataOptions = signal<number[]>([]);
  provinsiOptions = signal<ProvinsiOption[]>([]);
  pemdaOptions = signal<PemdaOption[]>([]);
  
  readonly bulanOptions: FilterOption[] = [
    { value: '1', label: 'Januari' },
    { value: '2', label: 'Februari' },
    { value: '3', label: 'Maret' },
    { value: '4', label: 'April' },
    { value: '5', label: 'Mei' },
    { value: '6', label: 'Juni' },
    { value: '7', label: 'Juli' },
    { value: '8', label: 'Agustus' },
    { value: '9', label: 'September' },
    { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' },
    { value: '12', label: 'Desember' },
  ];

  readonly levelWilayahOptions: FilterOption[] = [
    { value: '', label: 'Semua' },
    { value: 'provinsi', label: 'Provinsi' },
    { value: 'kabkota', label: 'Kota/Kabupaten' },
  ];

  // Computed select options for keu-select
  tanggalTarikSelectOptions = computed(() => 
    this.tanggalTarikOptions().map(o => ({ value: o.value, label: o.label }))
  );

  tahunDataSelectOptions = computed(() => 
    this.tahunDataOptions().map(t => ({ value: t.toString(), label: t.toString() }))
  );

  provinsiSelectOptions = computed(() => 
    this.provinsiOptions().map(p => ({ value: p.value, label: p.label }))
  );

  pemdaSelectOptions = computed(() => 
    this.pemdaOptions().map(p => ({ value: p.value, label: p.label }))
  );

  readonly levelWilayahSelectOptions = this.levelWilayahOptions.map(l => ({ value: l.value, label: l.label }));
  readonly bulanSelectOptions = this.bulanOptions.map(b => ({ value: b.value, label: b.label }));
  
  readonly pageSizeOptions = [
    { value: '10', label: '10' },
    { value: '25', label: '25' },
    { value: '50', label: '50' },
    { value: '100', label: '100' },
  ];

  // Model for multi-select bulan (ngModel binding)
  bulanModel: string[] = [];
  
  // Expose Math for template
  Math = Math;

  // ═══════════════════════════════════════════════════════════════════════════════
  // DATA STATE
  // ═══════════════════════════════════════════════════════════════════════════════

  stats = signal<PkbStats | null>(null);
  revenuePerDaerah = signal<RevenuePkbPerDaerah[]>([]);
  revenuePerGolongan = signal<RevenuePotensiPerGolongan[]>([]);
  revenuePerGolonganTotal = signal<RevenuePotensiPerGolongan | null>(null);
  
  // Pagination
  currentPage = signal(1);
  pageSize = signal(10);
  totalItems = signal(0);
  totalPages = computed(() => Math.ceil(this.totalItems() / this.pageSize()));

  // Loading states
  readonly isLoadingStats = this.catalogueService.isLoadingStats;
  readonly isLoadingRevenue = this.catalogueService.isLoadingRevenue;
  readonly isLoadingRevenueGolongan = signal(false);

  // Toggle for Rincian per Tahun
  showRincianPerTahun = signal(false);
  
  // Track which golongan rows are expanded (by jenisKendaraan)
  expandedGolongan = signal<Set<string>>(new Set());

  // ═══════════════════════════════════════════════════════════════════════════════
  // LIFECYCLE
  // ═══════════════════════════════════════════════════════════════════════════════

  ngOnInit(): void {
    this.loadFilterOptionsAndData();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // DATA LOADING
  // ═══════════════════════════════════════════════════════════════════════════════

  private loadFilterOptionsAndData(): void {
    // Load provinsi options (independent, no need to wait)
    this.catalogueService.getProvinsiOptions().subscribe((data) => {
      this.provinsiOptions.set(data);
    });

    // Load tanggalTarik and tahunData options, then set defaults and load data
    forkJoin({
      tanggalTarik: this.catalogueService.getTanggalTarikOptions(),
      tahunData: this.catalogueService.getTahunDataOptions(),
    }).subscribe(({ tanggalTarik, tahunData }) => {
      this.tanggalTarikOptions.set(tanggalTarik);
      this.tahunDataOptions.set(tahunData);

      // Set default filter values
      // a. Tanggal tarik: latest (first item, API returns sorted desc)
      const defaultTanggalTarik = tanggalTarik.length > 0 ? tanggalTarik[0].value : null;
      
      // b. Tahun data: latest year (first item)
      const defaultTahunData = tahunData.length > 0 ? tahunData[0] : null;
      
      // c. Bulan: month-1 (e.g., October → January-September = [1,2,3,4,5,6,7,8,9])
      const currentMonth = new Date().getMonth() + 1; // 1-12
      const defaultBulan = currentMonth > 1 
        ? Array.from({ length: currentMonth - 1 }, (_, i) => i + 1) 
        : null;

      // Update bulanModel for ngModel binding
      this.bulanModel = defaultBulan ? defaultBulan.map(b => b.toString()) : [];

      this.filter.update((current) => ({
        ...current,
        tanggalTarik: defaultTanggalTarik,
        tahunData: defaultTahunData,
        bulan: defaultBulan,
      }));

      // Now load dashboard data with filter params
      this.loadDashboardData();
    });
  }

  loadDashboardData(): void {
    const currentFilter = this.filter();

    this.catalogueService.getStats(currentFilter).subscribe((data) => {
      this.stats.set(data);
    });

    this.loadRevenueData();
    this.loadRevenuePerGolongan();
  }

  private loadRevenuePerGolongan(): void {
    this.isLoadingRevenueGolongan.set(true);
    this.catalogueService.getRevenuePotensiPerGolongan(this.filter()).subscribe({
      next: (response) => {
        this.revenuePerGolongan.set(response.data);
        this.revenuePerGolonganTotal.set(response.total);
      },
      error: (err) => {
        console.error('Error loading revenue per golongan:', err);
        this.isLoadingRevenueGolongan.set(false);
      },
      complete: () => this.isLoadingRevenueGolongan.set(false),
    });
  }

  toggleRincianPerTahun(): void {
    this.showRincianPerTahun.update(v => !v);
    
    if (this.showRincianPerTahun()) {
      // When turning ON, expand all rows
      const allGolongan = new Set<string>();
      this.revenuePerGolongan().forEach(item => {
        allGolongan.add(item.jenisKendaraan);
      });
      allGolongan.add('Total');
      this.expandedGolongan.set(allGolongan);
    } else {
      // When turning OFF, collapse all rows
      this.expandedGolongan.set(new Set());
    }
  }

  toggleGolongan(jenisKendaraan: string): void {
    this.expandedGolongan.update(current => {
      const newSet = new Set(current);
      if (newSet.has(jenisKendaraan)) {
        newSet.delete(jenisKendaraan);
      } else {
        newSet.add(jenisKendaraan);
      }
      return newSet;
    });
  }

  isGolonganExpanded(jenisKendaraan: string): boolean {
    return this.expandedGolongan().has(jenisKendaraan);
  }

  private loadRevenueData(): void {
    this.catalogueService
      .getRevenuePerDaerah(this.filter(), this.currentPage(), this.pageSize())
      .subscribe((response) => {
        this.revenuePerDaerah.set(response.data);
        this.totalItems.set(response.total);
      });
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // FILTER HANDLERS
  // ═══════════════════════════════════════════════════════════════════════════════

  onFilterChange(field: keyof PkbFilterState, value: any): void {
    this.filter.update((current) => ({
      ...current,
      [field]: value,
    }));

    if (field === 'provinsi' && value) {
      this.catalogueService.getPemdaOptions(value).subscribe((data) => {
        this.pemdaOptions.set(data);
        this.filter.update((current) => ({ ...current, pemda: null }));
      });
    }
    
    // Reload data immediately when levelWilayah changes
    if (field === 'levelWilayah') {
      this.currentPage.set(1);
      this.loadRevenueData();
    }
  }

  onBulanChange(values: any): void {
    // Handle multi-select values from ngModel
    const valuesArray = Array.isArray(values) ? values : (values ? [values] : []);
    const bulanNumbers = valuesArray.length > 0 ? valuesArray.map((v: string) => +v) : null;
    this.filter.update((current) => ({
      ...current,
      bulan: bulanNumbers,
    }));
  }

  onApplyFilter(): void {
    this.currentPage.set(1);
    this.loadDashboardData();
  }

  onResetFilter(): void {
    // Get default values same as initialization
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    const defaultBulan = currentMonth > 1 
      ? Array.from({ length: currentMonth - 1 }, (_, i) => i + 1) 
      : null;
    
    // Reset bulanModel for ngModel binding
    this.bulanModel = defaultBulan ? defaultBulan.map(b => b.toString()) : [];
    
    this.filter.set({
      tanggalTarik: this.tanggalTarikOptions().length > 0 ? this.tanggalTarikOptions()[0].value : null,
      tahunData: this.tahunDataOptions().length > 0 ? this.tahunDataOptions()[0] : null,
      provinsi: null,
      pemda: null,
      bulan: defaultBulan,
      tahunAwal: 2025,
      tahunAkhir: currentYear,
      levelWilayah: null,
    });
    this.pemdaOptions.set([]);
    this.currentPage.set(1);
    this.loadDashboardData();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // PAGINATION
  // ═══════════════════════════════════════════════════════════════════════════════

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadRevenueData();
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1); // Reset to first page
    this.loadRevenueData();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // FORMATTERS
  // ═══════════════════════════════════════════════════════════════════════════════

  formatCurrency(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }

  formatNumber(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
  }

  formatPercent(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return `${value.toFixed(2)}%`;
  }
}
