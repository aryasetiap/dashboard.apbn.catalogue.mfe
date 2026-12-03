import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { CommodityData, CommoditySeries, CommodityState, formatPeriod, formatValue, normalizeCommodity, percentageChange, parseCommodityResponse } from './komoditas.model';
import { getShellAuthContext } from '../../../../core/auth/shell-auth-context';
import { environment } from '../../../../../environments/environment';

export const COMMODITY_PREVIEW_DATA = new InjectionToken<CommodityData>('W06 development preview');
Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);

@Component({ selector: 'app-komoditas', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent],
  templateUrl: './komoditas.component.html', styleUrl: './komoditas.component.scss' })
export class KomoditasComponent {
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  private readonly preview = inject(COMMODITY_PREVIEW_DATA, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private request?: AbortController;
  private chart: Chart<'line'> | null = null;
  readonly data = signal<CommodityData | null>(this.preview);
  readonly state = signal<CommodityState>(this.preview ? (this.preview.series.every(series => series.observations.some(row => row.value !== null && Number.isFinite(row.value))) ? 'ready' : 'partial') : 'loading');
  readonly selectedId = signal('brent');
  readonly months = signal(12);
  readonly selected = computed(() => this.data()?.series.find(series => series.id === this.selectedId()));
  readonly observations = computed(() => normalizeCommodity(this.selected()?.observations ?? []));
  readonly rows = computed(() => this.observations().slice(-this.months()));
  readonly formatValue = formatValue;
  readonly formatPeriod = formatPeriod;
  readonly percentageChange = percentageChange;
  rowsFor(series: CommoditySeries) { return normalizeCommodity(series.observations); }

  @ViewChild('trend') set trendCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.chart?.destroy(); this.chart = null;
    if (!element) return;
    this.chart = new Chart(element.nativeElement, { type: 'line', data: { labels: [], datasets: [{ label: '', data: [], borderColor: '#1768a6', backgroundColor: '#1768a6', borderWidth: 2, pointRadius: 2, spanGaps: false }] }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 4, maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 4 } } } } });
    this.updateChart();
  }
  constructor() { if (!this.preview) void this.load(); this.destroyRef.onDestroy(() => { this.request?.abort(); this.chart?.destroy(); this.chart = null; }); }
  async load(): Promise<void> {
    this.request?.abort(); const request = new AbortController(); this.request = request;
    this.state.set('loading'); this.data.set(null);
    try {
      const token = getShellAuthContext().accessToken;
      const base = environment.production ? environment.apiUrl : 'http://localhost:5001/api/dashboard-apbn-catalogue';
      const response = await fetch(`${base.replace(/\/+$/, '')}/makroekonomi/komoditas`, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: request.signal, credentials: 'omit' });
      if (!response.ok) throw new Error('Request failed');
      const body = await response.json(); const data = body?.success ? parseCommodityResponse(body.data) : null;
      if (!data) throw new Error('Invalid response');
      if (request.signal.aborted) return;
      this.data.set(data);
      const populated = data.series.filter(s => s.observations.some(row => row.value !== null)).length;
      this.state.set(!populated ? 'empty' : populated === data.series.length ? 'ready' : 'partial');
      this.updateChart();
    } catch { if (!request.signal.aborted) this.state.set('error'); }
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
  selectCommodity(id: string): void { this.selectedId.set(id); this.updateChart(); }
  selectMonths(months: number): void { this.months.set(months); this.updateChart(); }
  private updateChart(): void {
    if (!this.chart) return;
    this.chart.data.labels = this.rows().map(row => formatPeriod(row.period));
    this.chart.data.datasets[0].data = this.rows().map(row => row.value);
    this.chart.data.datasets[0].label = `${this.selected()?.label ?? ''} (${this.selected()?.unit ?? ''})`;
    this.chart.data.datasets[0].borderColor = '#a16207';
    this.chart.data.datasets[0].backgroundColor = '#a16207';
    this.chart.update();
  }
}
