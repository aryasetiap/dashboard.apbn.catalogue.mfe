import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  KeuButtonComponent,
  KeuSelectComponent,
} from '@danarakca/keu-ui';

import { CatalogueService } from '../../services/catalogue.service';
import {
  PkbFilterState,
  KendaraanAktifPerGolongan,
  ProvinsiOption,
  PemdaOption,
  TanggalTarikOption,
  GOLONGAN_LABELS,
  GolonganKendaraan,
  FilterOption,
} from '../../models/catalogue.model';

@Component({
  selector: 'app-kepatuhan',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    KeuButtonComponent,
    KeuSelectComponent,
  ],
  templateUrl: './kepatuhan.component.html',
  styleUrls: ['./kepatuhan.component.scss'],
})
export class KepatuhanComponent implements OnInit {
  private readonly catalogueService = inject(CatalogueService);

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

  // Computed select options for keu-select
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

  // ═══════════════════════════════════════════════════════════════════════════════
  // DATA STATE
  // ═══════════════════════════════════════════════════════════════════════════════

  kendaraanPerGolongan = signal<KendaraanAktifPerGolongan[]>([]);

  // ═══════════════════════════════════════════════════════════════════════════════
  // LIFECYCLE
  // ═══════════════════════════════════════════════════════════════════════════════

  ngOnInit(): void {
    this.loadFilterOptions();
    this.loadDashboardData();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // DATA LOADING
  // ═══════════════════════════════════════════════════════════════════════════════

  private loadFilterOptions(): void {
    this.catalogueService.getTanggalTarikOptions().subscribe((data) => {
      this.tanggalTarikOptions.set(data);
    });

    this.catalogueService.getTahunDataOptions().subscribe((data) => {
      this.tahunDataOptions.set(data);
    });

    this.catalogueService.getProvinsiOptions().subscribe((data) => {
      this.provinsiOptions.set(data);
    });
  }

  loadDashboardData(): void {
    const currentFilter = this.filter();
    this.catalogueService.getKendaraanPerGolongan(currentFilter).subscribe((data) => {
      this.kendaraanPerGolongan.set(data);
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

    if (field === 'kdProvinsi' && value) {
      this.catalogueService.getPemdaOptions(value).subscribe((data) => {
        this.pemdaOptions.set(data);
        this.filter.update((current) => ({ ...current, kdPemda: null }));
      });
    }
  }

  onApplyFilter(): void {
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
    this.loadDashboardData();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // FORMATTERS
  // ═══════════════════════════════════════════════════════════════════════════════

  formatNumber(value: number | null | undefined): string {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('id-ID').format(value);
  }

  getGolonganLabel(golongan: GolonganKendaraan): string {
    return GOLONGAN_LABELS[golongan] || golongan;
  }
}
