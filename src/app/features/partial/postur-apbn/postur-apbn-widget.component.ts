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
import { HttpClient } from '@angular/common/http';

/**
 * API Response structure from DJPPR Command Wall
 */
export interface PosturApbnApiResponse {
  success: boolean;
  message: string;
  data: {
    tahunAnggaran: number;
    asOfDate: string;
    pendapatanPaguTrillion: number;
    pendapatanRealisasiTrillion: number;
    pendapatanPersen: number;
    belanjaPaguTrillion: number;
    belanjaRealisasiTrillion: number;
    belanjaPersen: number;
    keseimbanganPrimerPaguTrillion: number;
    keseimbanganPrimerRealisasiTrillion: number;
    defisitPaguTrillion: number;
    defisitRealisasiTrillion: number;
    defisitPersen: number;
    pembiayaanPaguTrillion: number;
    pembiayaanRealisasiTrillion: number;
    pembiayaanPersen: number;
    silpaTrillion: number;
    level1Items: Level1Item[];
  };
}

export interface Level1Item {
  axisSeq: number;
  id: number;
  uraian: string;
  paguTrillion: number;
  realisasiTrillion: number;
  capaianPersen: number;
  categoryType: string;
  status: string;
}

interface TableRow {
  uraian: string;
  pagu: number;
  realisasi: number;
  persen: number;
  isHeader: boolean;
  isDefisit: boolean;
  indent: number;
}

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
          <span *ngIf="asOfDate" class="date-info">Data per {{ asOfDate }}</span>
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
                  [class.row-defisit]="row.isDefisit">
                <td class="col-uraian" [style.padding-left.px]="12 + (row.indent * 16)">
                  {{ row.uraian }}
                </td>
                <td class="col-num">{{ formatNumber(row.pagu) }}</td>
                <td class="col-num">{{ formatNumber(row.realisasi) }}</td>
                <td class="col-num" [class.negative]="row.persen < 0">{{ formatPersen(row.persen) }}</td>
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
  `],
})
export class PosturApbnWidgetComponent implements OnInit, OnDestroy {
  @Input() title = 'Postur APBN';
  @Input() apiUrl = 'https://demo-coreapbn.kemenkeu.go.id/api/pr-widget/api/widgets/djppr-command-wall/apbn';

  tableRows: TableRow[] = [];
  tahunAnggaran = 0;
  asOfDate = '';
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

    this.http.get<PosturApbnApiResponse>(this.apiUrl).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.processData(response.data);
        } else {
          this.hasError = true;
          this.errorMessage = response.message || 'Failed to load data';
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

  private processData(data: PosturApbnApiResponse['data']): void {
    this.tahunAnggaran = data.tahunAnggaran;
    this.asOfDate = data.asOfDate;

    this.tableRows = [];

    // A. PENDAPATAN NEGARA
    this.tableRows.push({
      uraian: 'A. PENDAPATAN NEGARA',
      pagu: data.pendapatanPaguTrillion,
      realisasi: data.pendapatanRealisasiTrillion,
      persen: data.pendapatanPersen,
      isHeader: true,
      isDefisit: false,
      indent: 0,
    });

    // Add level1Items for PENDAPATAN
    const pendapatanItems = data.level1Items.filter(item => item.categoryType === 'PENDAPATAN');
    pendapatanItems.forEach(item => {
      this.tableRows.push({
        uraian: item.uraian,
        pagu: item.paguTrillion,
        realisasi: item.realisasiTrillion,
        persen: item.capaianPersen,
        isHeader: false,
        isDefisit: false,
        indent: 1,
      });
    });

    // B. BELANJA NEGARA
    this.tableRows.push({
      uraian: 'B. BELANJA NEGARA',
      pagu: data.belanjaPaguTrillion,
      realisasi: data.belanjaRealisasiTrillion,
      persen: data.belanjaPersen,
      isHeader: true,
      isDefisit: false,
      indent: 0,
    });

    // Add level1Items for BELANJA
    const belanjaItems = data.level1Items.filter(item => item.categoryType === 'BELANJA');
    belanjaItems.forEach(item => {
      this.tableRows.push({
        uraian: item.uraian,
        pagu: item.paguTrillion,
        realisasi: item.realisasiTrillion,
        persen: item.capaianPersen,
        isHeader: false,
        isDefisit: false,
        indent: 1,
      });
    });

    // C. KESEIMBANGAN PRIMER
    const keseimbanganPrimerItem = data.level1Items.find(item => item.categoryType === 'KESEIMBANGAN_PRIMER');
    if (keseimbanganPrimerItem) {
      this.tableRows.push({
        uraian: 'C. KESEIMBANGAN PRIMER',
        pagu: data.keseimbanganPrimerPaguTrillion,
        realisasi: data.keseimbanganPrimerRealisasiTrillion,
        persen: keseimbanganPrimerItem.capaianPersen,
        isHeader: false,
        isDefisit: false,
        indent: 0,
      });
    }

    // D. SURPLUS/DEFISIT
    this.tableRows.push({
      uraian: 'D. SURPLUS / DEFISIT',
      pagu: data.defisitPaguTrillion,
      realisasi: data.defisitRealisasiTrillion,
      persen: data.defisitPersen,
      isHeader: false,
      isDefisit: true,
      indent: 0,
    });

    // E. PEMBIAYAAN
    this.tableRows.push({
      uraian: 'E. PEMBIAYAAN',
      pagu: data.pembiayaanPaguTrillion,
      realisasi: data.pembiayaanRealisasiTrillion,
      persen: data.pembiayaanPersen,
      isHeader: true,
      isDefisit: false,
      indent: 0,
    });

    // Add level1Items for PEMBIAYAAN
    const pembiayaanItems = data.level1Items.filter(item => 
      item.categoryType !== 'PENDAPATAN' && 
      item.categoryType !== 'BELANJA' && 
      item.categoryType !== 'KESEIMBANGAN_PRIMER' &&
      item.categoryType !== 'DEFISIT'
    );
    pembiayaanItems.forEach(item => {
      if (item.categoryType !== 'KESEIMBANGAN_PRIMER') {
        this.tableRows.push({
          uraian: item.uraian,
          pagu: item.paguTrillion,
          realisasi: item.realisasiTrillion,
          persen: item.capaianPersen,
          isHeader: false,
          isDefisit: item.categoryType === 'DEFISIT',
          indent: 1,
        });
      }
    });

    // F. SILPA
    this.tableRows.push({
      uraian: 'F. SILPA',
      pagu: 0,
      realisasi: data.silpaTrillion,
      persen: 0,
      isHeader: false,
      isDefisit: false,
      indent: 0,
    });
  }

  formatNumber(value: number): string {
    if (value === 0) return '-';
    const negative = value < 0;
    const formatted = Math.abs(value).toLocaleString('id-ID', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
    return negative ? `(${formatted})` : formatted;
  }

  formatPersen(value: number): string {
    if (value === 0) return '-';
    const negative = value < 0;
    const formatted = Math.abs(value).toLocaleString('id-ID', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
    return negative ? `(${formatted}%)` : `${formatted}%`;
  }
}
