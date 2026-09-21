import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  KeuTabsComponent,
  KeuButtonComponent,
  KeuAlertComponent,
  KeuChipComponent,
  KeuDividerComponent,
  KeuSelectComponent,
  KeuPaginationComponent,
  KeuModalComponent,
  KeuToggleComponent,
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
  UnitRevenue,
  RasioPajak,
  GOLONGAN_OPTIONS,
  GOLONGAN_LABELS,
  GolonganKendaraan,
  FilterOption,
} from '../../models/catalogue.model';

@Component({
  selector: 'app-potensi',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    KeuTabsComponent,
    KeuButtonComponent,
    KeuAlertComponent,
    KeuChipComponent,
    KeuDividerComponent,
    KeuSelectComponent,
    KeuPaginationComponent,
    KeuModalComponent,
    KeuToggleComponent,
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

  readonly bulanSelectOptions = this.bulanOptions.map(b => ({ value: b.value, label: b.label }));
  readonly levelWilayahSelectOptions = this.levelWilayahOptions.map(l => ({ value: l.value, label: l.label }));
  readonly golonganSelectOptions = GOLONGAN_OPTIONS.map(g => ({ value: g.value, label: g.label }));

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
  // REFERENCE DATA
  // ═══════════════════════════════════════════════════════════════════════════════

  readonly refTabs = [
    { value: 'unit-revenue', label: 'Referensi Unit Revenue' },
    { value: 'rasio-pajak', label: 'Referensi Rasio Pajak' },
  ];
  activeRefTab = signal<string>('unit-revenue');

  unitRevenueList = signal<UnitRevenue[]>([]);
  rasioPajakList = signal<RasioPajak[]>([]);

  // Modal state
  isUnitRevenueModalOpen = signal(false);
  isRasioPajakModalOpen = signal(false);
  editingUnitRevenue = signal<UnitRevenue | null>(null);
  editingRasioPajak = signal<RasioPajak | null>(null);

  // Form state
  unitRevenueForm = signal({
    golongan: '' as GolonganKendaraan | '',
    tahun: new Date().getFullYear(),
    unitRevenue: 0,
    isAktif: false,
  });

  rasioPajakForm = signal({
    tahun: new Date().getFullYear(),
    porsiPkb: 0,
    porsiOpsen: 0,
    isAktif: false,
  });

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

  private loadReferenceData(): void {
    this.catalogueService.getUnitRevenueList().subscribe((data) => {
      this.unitRevenueList.set(data);
    });

    this.catalogueService.getRasioPajakList().subscribe((data) => {
      this.rasioPajakList.set(data);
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
  // TAB HANDLERS
  // ═══════════════════════════════════════════════════════════════════════════════

  onRefTabChange(tab: string): void {
    this.activeRefTab.set(tab);
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // UNIT REVENUE HANDLERS
  // ═══════════════════════════════════════════════════════════════════════════════

  openAddUnitRevenueModal(): void {
    this.editingUnitRevenue.set(null);
    this.unitRevenueForm.set({
      golongan: '',
      tahun: new Date().getFullYear(),
      unitRevenue: 0,
      isAktif: false,
    });
    this.isUnitRevenueModalOpen.set(true);
  }

  openEditUnitRevenueModal(item: UnitRevenue): void {
    this.editingUnitRevenue.set(item);
    this.unitRevenueForm.set({
      golongan: item.golongan,
      tahun: item.tahun,
      unitRevenue: item.unitRevenue,
      isAktif: item.isAktif,
    });
    this.isUnitRevenueModalOpen.set(true);
  }

  saveUnitRevenue(): void {
    const form = this.unitRevenueForm();
    if (!form.golongan) return;

    const data = {
      golongan: form.golongan as GolonganKendaraan,
      tahun: form.tahun,
      unitRevenue: form.unitRevenue,
      isAktif: form.isAktif,
    };

    const editing = this.editingUnitRevenue();
    if (editing) {
      this.catalogueService.updateUnitRevenue(editing.id, data).subscribe(() => {
        this.loadReferenceData();
        this.isUnitRevenueModalOpen.set(false);
      });
    } else {
      this.catalogueService.createUnitRevenue(data).subscribe(() => {
        this.loadReferenceData();
        this.isUnitRevenueModalOpen.set(false);
      });
    }
  }

  deleteUnitRevenue(item: UnitRevenue): void {
    if (confirm(`Hapus data unit revenue ${GOLONGAN_LABELS[item.golongan]} tahun ${item.tahun}?`)) {
      this.catalogueService.deleteUnitRevenue(item.id).subscribe(() => {
        this.loadReferenceData();
      });
    }
  }

  onUnitRevenueGolonganChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as GolonganKendaraan | '';
    this.unitRevenueForm.update((f) => ({ ...f, golongan: value }));
  }

  onUnitRevenueTahunChange(event: Event): void {
    const value = +(event.target as HTMLInputElement).value;
    this.unitRevenueForm.update((f) => ({ ...f, tahun: value }));
  }

  onUnitRevenueValueChange(event: Event): void {
    const value = +(event.target as HTMLInputElement).value;
    this.unitRevenueForm.update((f) => ({ ...f, unitRevenue: value }));
  }

  onUnitRevenueAktifChange(value: boolean): void {
    this.unitRevenueForm.update((f) => ({ ...f, isAktif: value }));
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // RASIO PAJAK HANDLERS
  // ═══════════════════════════════════════════════════════════════════════════════

  openAddRasioPajakModal(): void {
    this.editingRasioPajak.set(null);
    this.rasioPajakForm.set({
      tahun: new Date().getFullYear(),
      porsiPkb: 0,
      porsiOpsen: 0,
      isAktif: false,
    });
    this.isRasioPajakModalOpen.set(true);
  }

  openEditRasioPajakModal(item: RasioPajak): void {
    this.editingRasioPajak.set(item);
    this.rasioPajakForm.set({
      tahun: item.tahun,
      porsiPkb: item.porsiPkb,
      porsiOpsen: item.porsiOpsen,
      isAktif: item.isAktif,
    });
    this.isRasioPajakModalOpen.set(true);
  }

  saveRasioPajak(): void {
    const form = this.rasioPajakForm();
    const data = {
      tahun: form.tahun,
      porsiPkb: form.porsiPkb,
      porsiOpsen: form.porsiOpsen,
      isAktif: form.isAktif,
    };

    const editing = this.editingRasioPajak();
    if (editing) {
      this.catalogueService.updateRasioPajak(editing.id, data).subscribe(() => {
        this.loadReferenceData();
        this.isRasioPajakModalOpen.set(false);
      });
    } else {
      this.catalogueService.createRasioPajak(data).subscribe(() => {
        this.loadReferenceData();
        this.isRasioPajakModalOpen.set(false);
      });
    }
  }

  deleteRasioPajak(item: RasioPajak): void {
    if (confirm(`Hapus data rasio pajak tahun ${item.tahun}?`)) {
      this.catalogueService.deleteRasioPajak(item.id).subscribe(() => {
        this.loadReferenceData();
      });
    }
  }

  onRasioPajakTahunChange(event: Event): void {
    const value = +(event.target as HTMLInputElement).value;
    this.rasioPajakForm.update((f) => ({ ...f, tahun: value }));
  }

  onRasioPajakPorsiPkbChange(event: Event): void {
    const value = +(event.target as HTMLInputElement).value;
    this.rasioPajakForm.update((f) => ({ ...f, porsiPkb: value }));
  }

  onRasioPajakPorsiOpsenChange(event: Event): void {
    const value = +(event.target as HTMLInputElement).value;
    this.rasioPajakForm.update((f) => ({ ...f, porsiOpsen: value }));
  }

  onRasioPajakAktifChange(value: boolean): void {
    this.rasioPajakForm.update((f) => ({ ...f, isAktif: value }));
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

  getGolonganLabel(golongan: GolonganKendaraan): string {
    return GOLONGAN_LABELS[golongan] || golongan;
  }
}
