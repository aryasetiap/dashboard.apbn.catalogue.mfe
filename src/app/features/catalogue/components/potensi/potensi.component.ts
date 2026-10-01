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

import { CatalogueService } from '../../services/catalogue.service';
import {
  PkbFilterState,
  PkbStats,
  RevenuePkbPerDaerah,
  ProvinsiOption,
  PemdaOption,
  TanggalTarikOption,
  FilterOption,
} from '../../models/catalogue.model';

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
    tahunAwal: null,
    tahunAkhir: null,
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

  // ═══════════════════════════════════════════════════════════════════════════════
  // DATA STATE
  // ═══════════════════════════════════════════════════════════════════════════════

  stats = signal<PkbStats | null>(null);
  revenuePerDaerah = signal<RevenuePkbPerDaerah[]>([]);
  
  // Pagination
  currentPage = signal(1);
  pageSize = signal(10);
  totalItems = signal(0);
  totalPages = computed(() => Math.ceil(this.totalItems() / this.pageSize()));

  // Loading states
  readonly isLoadingStats = this.catalogueService.isLoadingStats;
  readonly isLoadingRevenue = this.catalogueService.isLoadingRevenue;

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

      // Set default filter values (latest/first available)
      const defaultTanggalTarik = tanggalTarik.length > 0 ? tanggalTarik[0].value : null;
      const defaultTahunData = tahunData.length > 0 ? tahunData[0] : null;

      this.filter.update((current) => ({
        ...current,
        tanggalTarik: defaultTanggalTarik,
        tahunData: defaultTahunData,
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
  }

  onApplyFilter(): void {
    this.currentPage.set(1);
    this.loadDashboardData();
  }

  onResetFilter(): void {
    this.filter.set({
      tanggalTarik: null,
      tahunData: null,
    provinsi: null,
    pemda: null,
      bulan: null,
      tahunAwal: null,
      tahunAkhir: null,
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

  formatPercent(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return `${value.toFixed(2)}%`;
  }
}
