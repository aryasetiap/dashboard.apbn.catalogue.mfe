import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { MonetaryObservation, displayDate, displayNumber, normalizeObservations } from '../moneter-kurs/moneter-kurs.model';
import { UsData, UsSeries, UsState, filterMonths, yieldSpread } from './moneter-as.model';

export const US_MONETARY_PREVIEW_DATA = new InjectionToken<UsData>('W10 development preview');
Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);
@Component({ selector: 'app-moneter-as', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent], templateUrl: './moneter-as.component.html', styleUrl: './moneter-as.component.scss' })
export class MoneterAsComponent {
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  readonly chartView = signal<'trend' | 'spread'>('trend');
  private readonly preview = inject(US_MONETARY_PREVIEW_DATA, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private trend: Chart<'line'> | null = null;
  private spreadChart: Chart<'line'> | null = null;
  readonly data = signal<UsData | null>(this.preview);
  readonly state = signal<UsState>(this.preview ? 'ready' : 'unavailable');
  readonly selectedId = signal('fedfunds');
  readonly months = signal(12);
  readonly selected = computed(() => this.data()?.series.find(item => item.id === this.selectedId()));
  readonly rows = computed(() => filterMonths(this.selected()?.observations ?? [], this.months()));
  readonly spread = computed(() => filterMonths(yieldSpread(this.data()?.series.find(item => item.id === 'dgs10')?.observations ?? [], this.data()?.series.find(item => item.id === 'dgs2')?.observations ?? []), this.months()));
  readonly displayDate = displayDate;
  readonly displayNumber = displayNumber;
  rowsFor(series: UsSeries): MonetaryObservation[] { return normalizeObservations(series.observations); }
  @ViewChild('trendGraph') set trendCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.trend?.destroy(); this.trend = element ? this.createChart(element.nativeElement, this.rows(), `${this.selected()?.label ?? ''} (${this.selected()?.unit ?? ''})`) : null;
  }
  @ViewChild('spreadGraph') set spreadCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.spreadChart?.destroy(); this.spreadChart = element ? this.createChart(element.nativeElement, this.spread(), 'Spread UST 10Y–2Y (bps)') : null;
  }
  constructor() { this.destroyRef.onDestroy(() => { this.trend?.destroy(); this.spreadChart?.destroy(); this.trend = null; this.spreadChart = null; }); }
  openDetails(): void { this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null; this.detailOpen.set(true); setTimeout(() => this.detailDialog?.nativeElement.querySelector<HTMLElement>('.keu-modal__close')?.focus()); }
  closeDetails(): void { if (!this.detailOpen()) return; this.detailOpen.set(false); setTimeout(() => this.lastFocus?.focus()); }
  @HostListener('document:keydown.escape') onEscape(): void { this.closeDetails(); }
  @HostListener('document:keydown.tab', ['$event']) onTab(event: Event): void {
    if (!this.detailOpen()) return;
    const controls = Array.from(this.detailDialog?.nativeElement.querySelectorAll<HTMLElement>('[role="dialog"] button:not(:disabled), [role="dialog"] a[href], [role="dialog"] [tabindex]:not([tabindex="-1"])') ?? []).filter(item => item.getClientRects().length > 0);
    if (!controls.length) return;
    if ((event as KeyboardEvent).shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls[controls.length - 1].focus(); }
    else if (!(event as KeyboardEvent).shiftKey && document.activeElement === controls[controls.length - 1]) { event.preventDefault(); controls[0].focus(); }
  }
  selectSeries(id: string): void { this.selectedId.set(id); this.chartView.set('trend'); this.updateChart(this.trend, this.rows(), `${this.selected()?.label ?? ''} (${this.selected()?.unit ?? ''})`); }
  selectMonths(months: number): void { this.months.set(months); this.updateChart(this.trend, this.rows(), `${this.selected()?.label ?? ''} (${this.selected()?.unit ?? ''})`); this.updateChart(this.spreadChart, this.spread(), 'Spread UST 10Y–2Y (bps)'); }
  private createChart(canvas: HTMLCanvasElement, rows: MonetaryObservation[], label: string): Chart<'line'> {
    const color = label.startsWith('Spread') ? '#a16207' : '#1768a6';
    return new Chart(canvas, { type: 'line', data: { labels: rows.map(row => displayDate(row.date)), datasets: [{ label, data: rows.map(row => row.value), borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: 2, spanGaps: false }] }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 4, maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 4 } } } } });
  }
  private updateChart(chart: Chart<'line'> | null, rows: MonetaryObservation[], label: string): void {
    if (!chart) return; chart.data.labels = rows.map(row => displayDate(row.date)); chart.data.datasets[0].data = rows.map(row => row.value); chart.data.datasets[0].label = label; chart.update();
  }
}
