import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { MarketData, MarketSeries, MarketState, alignedSpread, displayDate, displayNumber, normalizeObservations, parseMarketResponse } from './pasar-sbn.model';
import { getShellAuthContext } from '../../../../core/auth/shell-auth-context';
import { environment } from '../../../../../environments/environment';

export const MARKET_PREVIEW_DATA = new InjectionToken<MarketData>('W07 development preview');
Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);

@Component({ selector: 'app-pasar-sbn', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent], templateUrl: './pasar-sbn.component.html', styleUrl: './pasar-sbn.component.scss' })
export class PasarSbnComponent {
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  private readonly preview = inject(MARKET_PREVIEW_DATA, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private request?: AbortController;
  private chart: Chart<'line'> | null = null;
  readonly data = signal<MarketData | null>(this.preview);
  readonly state = signal<MarketState>(this.preview ? 'ready' : 'loading');
  readonly selectedId = signal('sbn');
  readonly count = signal(12);
  readonly selected = computed(() => this.data()?.series.find(item => item.id === this.selectedId()));
  readonly rows = computed(() => {
    const observations = normalizeObservations(this.selected()?.observations ?? []);
    const latest = [...observations].reverse().find(row => row.value !== null);
    if (!latest) return [];
    const cutoff = new Date(`${latest.date}T00:00:00Z`);
    cutoff.setUTCMonth(cutoff.getUTCMonth() - this.count());
    return observations.filter(row => row.date > cutoff.toISOString().slice(0, 10));
  });
  readonly spread = computed(() => alignedSpread(this.data()?.series.find(s => s.id === 'sbn')?.observations ?? [], this.data()?.series.find(s => s.id === 'ust')?.observations ?? []));
  readonly displayDate = displayDate;
  readonly displayNumber = displayNumber;
  rowsFor(series: MarketSeries) { return normalizeObservations(series.observations); }
  latestFor(series: MarketSeries) { return [...this.rowsFor(series)].reverse().find(row => row.value !== null); }
  @ViewChild('trend') set trendCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.chart?.destroy(); this.chart = null;
    if (!element) return;
    this.chart = new Chart(element.nativeElement, { type: 'line', data: { labels: [], datasets: [{ label: '', data: [], borderColor: '#1768a6', backgroundColor: '#1768a6', borderWidth: 2, pointRadius: 2, spanGaps: false }] }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 4, maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 4 } } } } });
    this.updateChart();
  }
  constructor() {
    if (!this.preview) void this.load();
    this.destroyRef.onDestroy(() => { this.request?.abort(); this.chart?.destroy(); this.chart = null; });
  }
  async load(): Promise<void> {
    this.request?.abort();
    const request = new AbortController();
    this.request = request;
    this.state.set('loading');
    this.data.set(null);
    const token = getShellAuthContext().accessToken;
    try {
      const base = environment.production ? environment.apiUrl : 'http://localhost:5001/api/dashboard-apbn-catalogue';
      const response = await fetch(`${base.replace(/\/+$/, '')}/makroekonomi/pasar-sbn`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: request.signal, credentials: 'omit',
      });
      if (!response.ok) throw new Error('Request failed');
      const body = await response.json();
      const data = body?.success ? parseMarketResponse(body.data) : null;
      if (!data || data.series.length !== 4) throw new Error('Invalid response');
      if (request.signal.aborted) return;
      this.data.set(data);
      if (!data.series.find(item => item.id === this.selectedId())?.observations.some(row => row.value !== null)) {
        this.selectedId.set(data.series.find(item => item.observations.some(row => row.value !== null))?.id ?? data.series[0].id);
      }
      const available = data.series.filter(item => item.observations.some(row => row.value !== null)).length;
      this.state.set(available === 0 ? 'empty' : available < data.series.length || data.debt.value === null ? 'partial' : 'ready');
      this.updateChart();
    } catch {
      if (!request.signal.aborted) this.state.set('error');
    }
  }
  openDetails(): void {
    this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.detailOpen.set(true);
    setTimeout(() => this.detailDialog?.nativeElement.querySelector<HTMLElement>('.keu-modal__close')?.focus());
  }
  closeDetails(): void {
    if (!this.detailOpen()) return;
    this.detailOpen.set(false);
    setTimeout(() => this.lastFocus?.focus());
  }
  @HostListener('document:keydown.escape') onEscape(): void { this.closeDetails(); }
  @HostListener('document:keydown.tab', ['$event']) onTab(event: Event): void {
    if (!this.detailOpen()) return;
    const controls = Array.from(this.detailDialog?.nativeElement.querySelectorAll<HTMLElement>('[role="dialog"] button:not(:disabled), [role="dialog"] a[href], [role="dialog"] [tabindex]:not([tabindex="-1"])') ?? []).filter(item => item.getClientRects().length > 0);
    if (!controls.length) return;
    if ((event as KeyboardEvent).shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls[controls.length - 1].focus(); }
    else if (!(event as KeyboardEvent).shiftKey && document.activeElement === controls[controls.length - 1]) { event.preventDefault(); controls[0].focus(); }
  }
  selectSeries(id: string): void { this.selectedId.set(id); this.updateChart(); }
  selectCount(count: number): void { this.count.set(count); this.updateChart(); }
  private updateChart(): void {
    if (!this.chart) return;
    this.chart.data.labels = this.rows().map(row => displayDate(row.date));
    this.chart.data.datasets[0].data = this.rows().map(row => row.value);
    this.chart.data.datasets[0].label = `${this.selected()?.label ?? ''} (${this.selected()?.unit ?? ''})`;
    this.chart.update();
  }
}
