import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface AsumsiRow {
  indikator: string;
  years: { apbn: string; realisasi: string }[];
}

export interface AsumsiApiResponse {
  success: boolean;
  data: {
    years: string[];
    rows: {
      indikator: string;
      values: { apbn: string; realisasi: string }[];
    }[];
  };
  message?: string;
}

@Component({
  selector: 'app-asumsi-apbn-widget',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div class="asumsi-widget">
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

      <!-- Empty state -->
      <div *ngIf="!isLoading && !hasError && data.length === 0" class="empty-state">
        <div class="empty-icon">📊</div>
        <div class="empty-text">No asumsi data available</div>
      </div>

      <!-- Data table -->
      <div *ngIf="!isLoading && !hasError && data.length > 0" class="asumsi-table-container">
        <div class="table-header">
          <h3 class="table-title">{{ title }}</h3>
        </div>
        <div class="table-body">
          <table class="asumsi-table">
            <thead>
              <tr class="header-row-1">
                <th rowspan="2" class="col-indikator">Indikator</th>
                <th *ngFor="let y of years" colspan="2" class="col-year">{{ y }}</th>
              </tr>
              <tr class="header-row-2">
                <ng-container *ngFor="let y of years">
                  <th class="col-sub">APBN</th>
                  <th class="col-sub">Realisasi</th>
                </ng-container>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of data">
                <td class="col-indikator">{{ row.indikator }}</td>
                <ng-container *ngFor="let val of row.years">
                  <td class="col-val" [innerHTML]="formatCell(val.apbn)"></td>
                  <td class="col-val" [innerHTML]="formatCell(val.realisasi)"></td>
                </ng-container>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; height: 100%; }

    .asumsi-widget {
      height: 100%;
      background: #fff;
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    }

    /* Loading state */
    .loading-state {
      padding: 16px;
    }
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

    /* Empty state */
    .empty-state {
      padding: 32px;
      text-align: center;
      color: #999;
    }
    .empty-icon { font-size: 48px; margin-bottom: 12px; }
    .empty-text { font-size: 14px; }

    /* Table container */
    .asumsi-table-container {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .table-header {
      flex-shrink: 0;
      padding: 10px 14px;
      border-bottom: 1px solid #f0f0f0;
    }
    .table-title {
      margin: 0;
      font-size: clamp(13px, 2.5cqi, 17px);
      font-weight: 600;
      color: #333;
    }

    .table-body {
      flex: 1;
      overflow: auto;
    }

    /* Table styling */
    .asumsi-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    .asumsi-table thead .header-row-1 th {
      background: #003d7a;
      color: #fff;
      padding: 10px 12px;
      font-weight: 700;
      text-align: center;
      border: 1px solid #002d5a;
    }
    .asumsi-table thead .header-row-1 th.col-indikator {
      text-align: left;
    }
    .asumsi-table thead .header-row-2 th {
      background: #004d99;
      color: #fff;
      padding: 6px 12px;
      font-weight: 600;
      font-size: 12px;
      text-align: center;
      border: 1px solid #002d5a;
    }

    .asumsi-table .col-indikator {
      text-align: left;
      min-width: 180px;
    }
    .asumsi-table .col-val {
      text-align: center;
      min-width: 80px;
      white-space: pre-line;
    }

    .asumsi-table tbody td {
      padding: 10px 12px;
      border-bottom: 1px solid #f0f0f0;
      border-right: 1px solid #f0f0f0;
      color: #333;
      vertical-align: top;
    }
    .asumsi-table tbody td.col-indikator {
      font-weight: 600;
    }
  `],
})
export class AsumsiApbnWidgetComponent implements OnInit, OnDestroy, OnChanges {
  @Input() title = 'Asumsi APBN';
  @Input() apiResponse: AsumsiApiResponse | null = null;

  data: AsumsiRow[] = [];
  years: string[] = [];
  isLoading = true;
  hasError = false;
  errorMessage = '';

  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.processApiResponse();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['apiResponse']) {
      this.processApiResponse();
    }
  }

  ngOnDestroy(): void {}

  private processApiResponse(): void {
    this.isLoading = true;
    this.hasError = false;

    try {
      if (!this.apiResponse) {
        this.data = [];
        this.isLoading = false;
        this.cdr.markForCheck();
        return;
      }

      if (!this.apiResponse.success || !this.apiResponse.data) {
        this.hasError = true;
        this.errorMessage = this.apiResponse.message || 'Invalid API response format';
        this.isLoading = false;
        this.cdr.markForCheck();
        return;
      }

      this.years = this.apiResponse.data.years || [];
      this.data = (this.apiResponse.data.rows || []).map(r => ({
        indikator: r.indikator,
        years: r.values || [],
      }));

      this.isLoading = false;
      this.cdr.markForCheck();
    } catch (e) {
      this.hasError = true;
      this.errorMessage = 'Failed to process data';
      this.isLoading = false;
      this.cdr.markForCheck();
    }
  }

  formatCell(value: string): string {
    if (!value) return '-';
    return value.replace(/\n/g, '<br>');
  }
}
