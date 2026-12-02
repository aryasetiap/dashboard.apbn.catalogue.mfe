import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { BarController, BarElement, CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { displayDate, displayNumber, normalizeObservations } from '../moneter-kurs/moneter-kurs.model';
import { comparisonRows, GlobalTradeData, GlobalTradeState, TradeFlow } from './global-trade.model';

export const GLOBAL_TRADE_PREVIEW_DATA = new InjectionToken<GlobalTradeData>('W12 development preview');
Chart.register(BarController, BarElement, CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);

@Component({ selector: 'app-perdagangan-global', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent], templateUrl: './global-trade.component.html', styleUrl: './global-trade.component.scss' })
export class GlobalTradeComponent {
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  readonly chartView = signal<'volume' | 'partners' | 'commodities'>('volume');
  private readonly preview = inject(GLOBAL_TRADE_PREVIEW_DATA, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private line: Chart<'line'> | null = null;
  private partners: Chart<'bar'> | null = null;
  private commodities: Chart<'bar'> | null = null;
  readonly data = signal<GlobalTradeData | null>(this.preview);
  readonly state = signal<GlobalTradeState>(this.preview ? 'ready' : 'unavailable');
  readonly year = signal(2025);
  readonly flow = signal<TradeFlow>('ekspor');
  readonly hs = signal('HS 2022');
  readonly code = signal('Semua');
  readonly volume = computed(() => normalizeObservations(this.data()?.volume ?? []).filter(row => row.date.startsWith(String(this.year()))));
  readonly comparison = computed(() => comparisonRows(this.data()?.comparisons ?? [], this.year(), this.flow(), this.hs(), this.code()));
  readonly displayDate = displayDate;
  readonly displayNumber = displayNumber;
  @ViewChild('volumeGraph') set volumeCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.line?.destroy();
    this.line = element ? new Chart(element.nativeElement, { type: 'line', data: { labels: [], datasets: [{ label: 'Indeks volume dunia', data: [], borderColor: '#1768a6', borderWidth: 2, pointRadius: 2, spanGaps: false }] }, options: { responsive: true, maintainAspectRatio: false, animation: false } }) : null;
    this.updateCharts();
  }
  @ViewChild('partnersGraph') set partnersCanvas(element: ElementRef<HTMLCanvasElement> | undefined) { this.partners?.destroy(); this.partners = element ? this.createBar(element.nativeElement, '#147c78') : null; this.updateCharts(); }
  @ViewChild('commoditiesGraph') set commoditiesCanvas(element: ElementRef<HTMLCanvasElement> | undefined) { this.commodities?.destroy(); this.commodities = element ? this.createBar(element.nativeElement, '#a16207') : null; this.updateCharts(); }
  constructor() { this.destroyRef.onDestroy(() => { this.line?.destroy(); this.partners?.destroy(); this.commodities?.destroy(); }); }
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
  selectYear(year: number): void { this.year.set(year); this.updateCharts(); }
  selectFlow(flow: TradeFlow): void { this.flow.set(flow); this.updateCharts(); }
  selectHs(hs: string): void { this.hs.set(hs); this.updateCharts(); }
  selectCode(code: string): void { this.code.set(code); this.updateCharts(); }
  private createBar(canvas: HTMLCanvasElement, color: string): Chart<'bar'> {
    return new Chart(canvas, { type: 'bar', data: { labels: [], datasets: [{ label: '', data: [], backgroundColor: color }] }, options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false } });
  }
  private updateCharts(): void {
    const rows = this.comparison();
    if (this.line) { this.line.data.labels = this.volume().map(row => displayDate(row.date)); this.line.data.datasets[0].data = this.volume().map(row => row.value); this.line.update(); }
    for (const [chart, key] of [[this.partners, 'partner'], [this.commodities, 'commodity']] as const) {
      if (!chart) continue;
      chart.data.labels = rows.map(row => row[key]); chart.data.datasets[0].data = rows.map(row => row.value);
      chart.data.datasets[0].label = `${this.flow()} · miliar USD · ${this.year()} · ${this.hs()}`; chart.update();
    }
  }
}
