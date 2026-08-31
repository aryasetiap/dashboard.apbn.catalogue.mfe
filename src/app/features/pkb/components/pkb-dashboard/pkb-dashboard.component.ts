import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  KeuTabsComponent,
  KeuButtonComponent,
  KeuAlertComponent,
  KeuChipComponent,
  KeuDividerComponent,
  KeuSelectComponent,
  KeuInputComponent,
  KeuPaginationComponent,
  KeuModalComponent,
  KeuToggleComponent,
  KeuProgressBarComponent,
} from '@danarakca/keu-ui';

import { PkbService } from '../../services/pkb.service';
import {
  PkbFilterState,
  PkbStats,
  KendaraanAktifPerGolongan,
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
} from '../../models/pkb.model';

@Component({
  selector: 'app-pkb-dashboard',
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
    KeuInputComponent,
    KeuPaginationComponent,
    KeuModalComponent,
    KeuToggleComponent,
    KeuProgressBarComponent,
  ],
  templateUrl: './pkb-dashboard.component.html',
  styleUrls: ['./pkb-dashboard.component.scss'],
})
export class PkbDashboardComponent implements OnInit {
  private readonly pkbService = inject(PkbService);

  // ═══════════════════════════════════════════════════════════════════════════════
  // TAB CONFIGURATION
  // ═══════════════════════════════════════════════════════════════════════════════

  readonly tabs = [
    { value: 'kepatuhan', label: 'Tingkat Kepatuhan' },
    { value: 'potensi', label: 'Potensi PKB' },
  ];
  activeTab = signal<string>('potensi');

  // ═══════════════════════════════════════════════════════════════════════════════
  // FILTER STATE
  // ═══════════════════════════════════════════════════════════════════════════════

  readonly filter = signal<PkbFilterState>({
    tanggalTarik: null,
    tahunData: null,
    kdProvinsi: null,
    kdPemda: null,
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

  // Computed select options for keu-select (value/label format)
  tanggalTarikSelectOptions = computed(() => 
    this.tanggalTarikOptions().map(o => ({ value: o.value, label: o.label }))
  );

  tahunDataSelectOptions = computed(() => 
    this.tahunDataOptions().map(t => ({ value: t.toString(), label: t.toString() }))
  );

  provinsiSelectOptions = computed(() => 
    this.provinsiOptions().map(p => ({ value: p.kdProvinsi, label: p.namaProvinsi }))
  );

  pemdaSelectOptions = computed(() => 
    this.pemdaOptions().map(p => ({ value: p.kdPemda, label: p.namaPemda }))
  );

  readonly bulanSelectOptions = this.bulanOptions.map(b => ({ value: b.value, label: b.label }));

  readonly levelWilayahSelectOptions = this.levelWilayahOptions.map(l => ({ value: l.value, label: l.label }));

  readonly golonganSelectOptions = GOLONGAN_OPTIONS.map(g => ({ value: g.value, label: g.label }));

  // ═══════════════════════════════════════════════════════════════════════════════
  // DATA STATE
  // ═══════════════════════════════════════════════════════════════════════════════

  stats = signal<PkbStats | null>(null);
  kendaraanPerGolongan = signal<KendaraanAktifPerGolongan[]>([]);
  revenuePerDaerah = signal<RevenuePkbPerDaerah[]>([]);
  
  // Pagination
  currentPage = signal(1);
  pageSize = signal(10);
  totalItems = signal(0);
  totalPages = computed(() => Math.ceil(this.totalItems() / this.pageSize()));

  // Loading states from service
  readonly isLoadingStats = this.pkbService.isLoadingStats;
  readonly isLoadingRevenue = this.pkbService.isLoadingRevenue;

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
  readonly golonganOptions = GOLONGAN_OPTIONS;

  // Modal state
  isUnitRevenueModalOpen = signal(false);
  isRasioPajakModalOpen = signal(false);
  editingUnitRevenue = signal<UnitRevenue | null>(null);
  editingRasioPajak = signal<RasioPajak | null>(null);

  // Form state for new/edit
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
  // TABLE COLUMNS
  // ═══════════════════════════════════════════════════════════════════════════════

  readonly revenueTableColumns = [
    { key: 'levelWilayah', title: 'Level Wilayah', width: '120px' },
    { key: 'namaDaerah', title: 'Daerah', width: '200px' },
    { key: 'realisasiPkb', title: 'Realisasi PKB', width: '150px', align: 'right' as const },
    { key: 'realisasiOpsenPkb', title: 'Realisasi Opsen PKB', width: '150px', align: 'right' as const },
    { key: 'potensiPkb', title: 'Potensi PKB', width: '150px', align: 'right' as const },
    { key: 'potensiOpsenPkb', title: 'Potensi Opsen PKB', width: '150px', align: 'right' as const },
    { key: 'taxGapPkbOpsen', title: 'Tax Gap PKB + Opsen', width: '150px', align: 'right' as const },
    { key: 'taxEffort', title: 'Tax Effort', width: '100px', align: 'right' as const },
  ];

  readonly unitRevenueTableColumns = [
    { key: 'golongan', title: 'Golongan', width: '150px' },
    { key: 'tipe', title: 'Tipe', width: '100px' },
    { key: 'tahun', title: 'Tahun', width: '80px' },
    { key: 'unitRevenue', title: 'Unit Revenue', width: '150px', align: 'right' as const },
    { key: 'isAktif', title: 'Status', width: '100px' },
    { key: 'actions', title: 'Aksi', width: '120px' },
  ];

  readonly rasioPajakTableColumns = [
    { key: 'tahun', title: 'Tahun', width: '100px' },
    { key: 'porsiPkb', title: 'Porsi PKB', width: '120px', align: 'right' as const },
    { key: 'porsiOpsen', title: 'Porsi Opsen', width: '120px', align: 'right' as const },
    { key: 'isAktif', title: 'Status', width: '100px' },
    { key: 'actions', title: 'Aksi', width: '120px' },
  ];

  // ═══════════════════════════════════════════════════════════════════════════════
  // LIFECYCLE
  // ═══════════════════════════════════════════════════════════════════════════════

  ngOnInit(): void {
    this.loadFilterOptions();
    this.loadDashboardData();
    this.loadReferenceData();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // DATA LOADING
  // ═══════════════════════════════════════════════════════════════════════════════

  private loadFilterOptions(): void {
    this.pkbService.getTanggalTarikOptions().subscribe((data) => {
      this.tanggalTarikOptions.set(data);
    });

    this.pkbService.getTahunDataOptions().subscribe((data) => {
      this.tahunDataOptions.set(data);
    });

    this.pkbService.getProvinsiOptions().subscribe((data) => {
      this.provinsiOptions.set(data);
    });
  }

  loadDashboardData(): void {
    const currentFilter = this.filter();

    this.pkbService.getStats(currentFilter).subscribe((data) => {
      this.stats.set(data);
    });

    this.pkbService.getKendaraanPerGolongan(currentFilter).subscribe((data) => {
      this.kendaraanPerGolongan.set(data);
    });

    this.loadRevenueData();
  }

  private loadRevenueData(): void {
    this.pkbService
      .getRevenuePerDaerah(this.filter(), this.currentPage(), this.pageSize())
      .subscribe((response) => {
        this.revenuePerDaerah.set(response.data);
        this.totalItems.set(response.total);
      });
  }

  private loadReferenceData(): void {
    this.pkbService.getUnitRevenueList().subscribe((data) => {
      this.unitRevenueList.set(data);
    });

    this.pkbService.getRasioPajakList().subscribe((data) => {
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

    // Load pemda options when provinsi changes
    if (field === 'kdProvinsi' && value) {
      this.pkbService.getPemdaOptions(value).subscribe((data) => {
        this.pemdaOptions.set(data);
        // Reset pemda selection
        this.filter.update((current) => ({ ...current, kdPemda: null }));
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
      kdProvinsi: null,
      kdPemda: null,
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

  onTabChange(tab: string): void {
    this.activeTab.set(tab);
  }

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
      this.pkbService.updateUnitRevenue(editing.id, data).subscribe(() => {
        this.loadReferenceData();
        this.isUnitRevenueModalOpen.set(false);
      });
    } else {
      this.pkbService.createUnitRevenue(data).subscribe(() => {
        this.loadReferenceData();
        this.isUnitRevenueModalOpen.set(false);
      });
    }
  }

  deleteUnitRevenue(item: UnitRevenue): void {
    if (confirm(`Hapus data unit revenue ${GOLONGAN_LABELS[item.golongan]} tahun ${item.tahun}?`)) {
      this.pkbService.deleteUnitRevenue(item.id).subscribe(() => {
        this.loadReferenceData();
      });
    }
  }

  // Form input handlers for Unit Revenue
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
      this.pkbService.updateRasioPajak(editing.id, data).subscribe(() => {
        this.loadReferenceData();
        this.isRasioPajakModalOpen.set(false);
      });
    } else {
      this.pkbService.createRasioPajak(data).subscribe(() => {
        this.loadReferenceData();
        this.isRasioPajakModalOpen.set(false);
      });
    }
  }

  deleteRasioPajak(item: RasioPajak): void {
    if (confirm(`Hapus data rasio pajak tahun ${item.tahun}?`)) {
      this.pkbService.deleteRasioPajak(item.id).subscribe(() => {
        this.loadReferenceData();
      });
    }
  }

  // Form input handlers for Rasio Pajak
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

  formatNumber(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('id-ID').format(value);
  }

  formatPercent(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return `${value.toFixed(2)}%`;
  }

  getGolonganLabel(golongan: GolonganKendaraan): string {
    return GOLONGAN_LABELS[golongan] || golongan;
  }
}
