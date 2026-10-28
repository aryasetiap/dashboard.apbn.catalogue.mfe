import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';

/**
 * API Response structure from DJPPR Command Wall - i-Account
 * GET /api/widgets/djppr-command-wall/i-account?thang=YYYY&tglpost=YYYY-MM-DD
 */
export interface IAccountApiResponse {
  status: string;
  thang: string;
  thang_prior: string;
  as_of: string;
  message?: string;
  data: Record<string, Record<string, IAccountItem>>;
}

export interface IAccountItem {
  uraian: string;
  kode_akun: string;
  no: string;
  /** Nilai APBN dalam rupiah penuh (kecuali baris rasio seperti % terhadap PDB). */
  apbn: number | null;
  /** Nilai realisasi dalam rupiah penuh (kecuali baris rasio). */
  realisasi: number | null;
  pct_thd_apbn: number | null;
  apbn_excel: number | null;
}

interface TableRow {
  uraian: string;
  pagu: number | null;
  realisasi: number | null;
  persen: number | null;
  isHeader: boolean;
  isDefisit: boolean;
  /** Baris sub total (angka romawi) ditebalkan tanpa latar biru. */
  isSubHeader: boolean;
  /** Baris rasio (% terhadap PDB) ditampilkan apa adanya, bukan triliun. */
  isRatio: boolean;
  indent: number;
}

/** Urutan dan hierarki baris i-Account sesuai layout Ringkasan APBN. */
const ROW_LAYOUT: Array<{
  key: string;
  label?: string;
  indent: number;
  isHeader?: boolean;
  isSubHeader?: boolean;
  isDefisit?: boolean;
  isRatio?: boolean;
}> = [
  { key: 'A_pendapatan_negara', label: 'A. PENDAPATAN NEGARA', indent: 0, isHeader: true },
  { key: 'i_penerimaan_perpajakan', label: 'I. Penerimaan Perpajakan', indent: 1, isSubHeader: true },
  { key: 'i_1_penerimaan_pajak', label: '1. Penerimaan Pajak', indent: 2 },
  { key: 'i_2_kepabeanan_cukai', label: '2. Kepabeanan & Cukai', indent: 2 },
  { key: 'ii_pnbp', label: 'II. PNBP', indent: 1, isSubHeader: true },
  { key: 'iii_penerimaan_hibah', label: 'III. Penerimaan Hibah', indent: 1, isSubHeader: true },
  { key: 'B_belanja_negara', label: 'B. BELANJA NEGARA', indent: 0, isHeader: true },
  { key: 'I_belanja_pemerintah_pusat', label: 'I. Belanja Pemerintah Pusat', indent: 1, isSubHeader: true },
  { key: 'I_1_belanja_kl', label: '1. Belanja K/L', indent: 2 },
  { key: 'I_2_belanja_non_kl', label: '2. Belanja non-K/L', indent: 2 },
  { key: 'II_transfer_ke_daerah', label: 'II. Transfer ke Daerah', indent: 1, isSubHeader: true },
  { key: 'C_keseimbangan_primer', label: 'C. KESEIMBANGAN PRIMER', indent: 0, isSubHeader: true },
  { key: 'D_surplus_defisit', label: 'D. SURPLUS / (DEFISIT)', indent: 0, isDefisit: true },
  { key: 'D_pct_thd_pdb', label: '% thd PDB', indent: 1, isRatio: true },
  { key: 'E_pembiayaan_anggaran', label: 'E. PEMBIAYAAN ANGGARAN', indent: 0, isHeader: true },
];

const TRILLION = 1_000_000_000_000;

const BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

@Component({
  selector: 'app-postur-apbn-widget',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div class="postur-widget">
      <!-- Loading state -->
      <div *ngIf="isLoading" class="loading-state">
        <div class="skeleton-header"></div>
        <div class="skeleton-table">
          <div class="skeleton-row" *ngFor="let i of [1,2,3,4,5,6,7,8]"></div>
        </div>
      </div>

      <!-- Error state -->
      <div *ngIf="!isLoading && hasError" class="error-state">
        <div class="error-icon">⚠️</div>
        <div class="error-title">Error loading data</div>
        <div class="error-message">{{ errorMessage }}</div>
      </div>

      <!-- Data table -->
      <div *ngIf="!isLoading && !hasError && tableRows.length > 0" class="postur-table-container">
        <div class="table-header">
          <h3 class="table-title">{{ title }} {{ tahunAnggaran }}</h3>
          <span *ngIf="asOfDateLabel" class="date-info">Data per {{ asOfDateLabel }}</span>
        </div>
        <div class="table-body">
          <table class="postur-table">
            <thead>
              <tr>
                <th class="col-uraian">Uraian</th>
                <th class="col-num">APBN {{ tahunAnggaran }}<br><span class="unit">(Triliun Rp)</span></th>
                <th class="col-num">Realisasi<br><span class="unit">(Triliun Rp)</span></th>
                <th class="col-num">% Capaian</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of tableRows"
                  [class.row-header]="row.isHeader"
                  [class.row-sub-header]="row.isSubHeader"
                  [class.row-defisit]="row.isDefisit">
                <td class="col-uraian" [style.padding-left.px]="12 + (row.indent * 16)">
                  {{ row.uraian }}
                </td>
                <td class="col-num" [class.negative]="isNegative(row.pagu)">{{ formatNumber(row.pagu) }}</td>
                <td class="col-num" [class.negative]="isNegative(row.realisasi)">{{ formatNumber(row.realisasi) }}</td>
                <td class="col-num" [class.negative]="isNegative(row.persen)">{{ formatPersen(row.persen) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; height: 100%; }

    .postur-widget {
      height: 100%;
      background: #fff;
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    }

    /* Loading state */
    .loading-state { padding: 16px; }
    .skeleton-header {
      height: 24px;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 4px;
      margin-bottom: 16px;
      width: 200px;
    }
    .skeleton-row {
      height: 32px;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 4px;
      margin-bottom: 8px;
    }
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }

    /* Error state */
    .error-state {
      padding: 24px;
      text-align: center;
      color: #cf1322;
      background: #fff2f0;
      border-radius: 8px;
      margin: 16px;
    }
    .error-icon { font-size: 32px; margin-bottom: 8px; }
    .error-title { font-weight: 600; margin-bottom: 4px; }
    .error-message { font-size: 13px; color: #666; }

    /* Table container */
    .postur-table-container {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .table-header {
      flex-shrink: 0;
      padding: 12px 16px;
      border-bottom: 1px solid #f0f0f0;
      background: linear-gradient(135deg, #003d7a 0%, #0056a8 100%);
      color: #fff;
    }
    .table-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #ffc107;
    }
    .date-info {
      display: block;
      font-size: 12px;
      opacity: 0.85;
      margin-top: 2px;
    }

    .table-body {
      flex: 1;
      overflow: auto;
    }

    /* Table styling */
    .postur-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    .postur-table thead th {
      background: #f5f7fa;
      padding: 10px 12px;
      font-weight: 600;
      color: #333;
      border-bottom: 2px solid #003d7a;
      position: sticky;
      top: 0;
      z-index: 1;
    }
    .postur-table thead th .unit {
      font-weight: 400;
      font-size: 11px;
      color: #666;
    }

    .postur-table .col-uraian {
      text-align: left;
      min-width: 200px;
    }
    .postur-table .col-num {
      text-align: right;
      min-width: 100px;
      font-variant-numeric: tabular-nums;
    }

    .postur-table tbody td {
      padding: 10px 12px;
      border-bottom: 1px solid #f0f0f0;
      color: #333;
    }

    /* Row styles */
    .postur-table tbody tr.row-header td {
      background: #003d7a;
      color: #fff;
      font-weight: 600;
    }
    .postur-table tbody tr.row-sub-header td {
      font-weight: 600;
    }
    .postur-table tbody tr.row-defisit td {
      background: #fff3cd;
      color: #856404;
      font-weight: 600;
    }
    .postur-table tbody tr:hover:not(.row-header):not(.row-defisit) td {
      background: #f5f7fa;
    }

    .col-num.negative {
      color: #cf1322;
    }
    .postur-table tbody tr.row-header .col-num.negative {
      color: #ffb3ab;
    }
  `],
})
export class PosturApbnWidgetComponent implements OnInit, OnDestroy {
  @Input() title = 'Postur APBN';
  @Input() apiUrl = 'https://demo-coreapbn.kemenkeu.go.id/api/pr-widget/api/widgets/djppr-command-wall/i-account';
  /** Tahun anggaran yang diminta; default tahun berjalan. */
  @Input() thang: number | string = new Date().getFullYear();
  /** Tanggal posting (YYYY-MM-DD); kosongkan agar memakai default server (hari ini). */
  @Input() tglpost = '';

  tableRows: TableRow[] = [];
  tahunAnggaran: number | string = '';
  asOfDate = '';
  asOfDateLabel = '';
  isLoading = true;
  hasError = false;
  errorMessage = '';

  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.fetchData();
  }

  ngOnDestroy(): void {}

  private fetchData(): void {
    this.isLoading = true;
    this.hasError = false;

    let params = new HttpParams().set('thang', String(this.thang));
    if (this.tglpost) {
      params = params.set('tglpost', this.tglpost);
    }

    this.http.get<IAccountApiResponse>(this.apiUrl, { params }).subscribe({
      next: (response) => {
        const yearData = response?.data?.[String(response.thang ?? this.thang)];
        if (response?.status === 'success' && yearData) {
          this.tahunAnggaran = response.thang ?? this.thang;
          this.asOfDate = response.as_of ?? '';
          this.asOfDateLabel = this.formatAsOf(this.asOfDate);
          this.tableRows = this.buildRows(yearData);
        } else {
          this.hasError = true;
          this.errorMessage = response?.message || 'Failed to load data';
        }
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.hasError = true;
        this.errorMessage = err.message || 'Failed to fetch data';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private buildRows(data: Record<string, IAccountItem>): TableRow[] {
    const rows: TableRow[] = [];

    for (const layout of ROW_LAYOUT) {
      const item = data[layout.key];
      if (!item) continue;

      rows.push({
        uraian: layout.label ?? item.uraian,
        pagu: layout.isRatio ? item.apbn : this.toTrillion(item.apbn),
        realisasi: layout.isRatio ? item.realisasi : this.toTrillion(item.realisasi),
        persen: item.pct_thd_apbn,
        isHeader: layout.isHeader ?? false,
        isDefisit: layout.isDefisit ?? false,
        isSubHeader: layout.isSubHeader ?? false,
        isRatio: layout.isRatio ?? false,
        indent: layout.indent,
      });
    }

    // SiLPA / (SiKPA) = realisasi pembiayaan + realisasi surplus/(defisit); tidak ada padanannya di APBN.
    const pembiayaan = data['E_pembiayaan_anggaran'];
    const defisit = data['D_surplus_defisit'];
    if (pembiayaan?.realisasi != null && defisit?.realisasi != null) {
      rows.push({
        uraian: 'SiLPA / (SiKPA)',
        pagu: null,
        realisasi: this.toTrillion(pembiayaan.realisasi + defisit.realisasi),
        persen: null,
        isHeader: false,
        isDefisit: false,
        isSubHeader: false,
        isRatio: false,
        indent: 1,
      });
    }

    return rows;
  }

  /** 2026-10-27 -> 27 Oktober 2026 (DatePipe tidak dipakai karena locale id belum diregistrasi). */
  private formatAsOf(value: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (!match) return value;
    const [, year, month, day] = match;
    return `${Number(day)} ${BULAN_ID[Number(month) - 1]} ${year}`;
  }

  private toTrillion(value: number | null): number | null {
    return value == null ? null : value / TRILLION;
  }

  isNegative(value: number | null): boolean {
    return value != null && value < 0;
  }

  formatNumber(value: number | null): string {
    if (value == null || value === 0) return '–';
    const negative = value < 0;
    const formatted = Math.abs(value).toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return negative ? `(${formatted})` : formatted;
  }

  formatPersen(value: number | null): string {
    if (value == null || value === 0) return '–';
    const negative = value < 0;
    const formatted = Math.abs(value).toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return negative ? `(${formatted}%)` : `${formatted}%`;
  }
}
