import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { MonetaryData, MonetaryState, displayDate, displayNumber, normalizeObservations, parseMonetaryResponse } from './moneter-kurs.model';
import { getShellAuthContext } from '../../../../core/auth/shell-auth-context';
import { environment } from '../../../../../environments/environment';

export const MONETARY_PREVIEW_DATA = new InjectionToken<MonetaryData>('W04 development preview');
Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);

@Component({ selector: 'app-moneter-kurs', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent],
  templateUrl: './moneter-kurs.component.html', styleUrl: './moneter-kurs.component.scss' })
export class MoneterKursComponent {
  private readonly preview = inject(MONETARY_PREVIEW_DATA, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private request?: AbortController;
  private chart: Chart<'line'> | null = null;
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  readonly data = signal<MonetaryData | null>(this.preview);
  readonly state = signal<MonetaryState>(this.preview ? 'ready' : 'loading');
  readonly series = signal<'exchange' | 'rate'>('exchange');
  readonly count = signal(12);
  readonly rows = computed(() => {
    const observations = normalizeObservations(this.data()?.[this.series()] ?? []);
    const latest = observations.at(-1);
    if (!latest) return [];
    const cutoff = new Date(`${latest.date}T00:00:00Z`);
    cutoff.setUTCMonth(cutoff.getUTCMonth() - this.count());
    return observations.filter(row => row.date > cutoff.toISOString().slice(0, 10));
  });
  readonly displayDate = displayDate;
  readonly displayNumber = displayNumber;

  @ViewChild('trend') set trendCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.chart?.destroy(); this.chart = null;
    if (!element) return;
    this.chart = new Chart(element.nativeElement, { type: 'line', data: { labels: [], datasets: [{ label: '', data: [], borderColor: '#1768a6', backgroundColor: '#1768a6', borderWidth: 2, pointRadius: 1, pointHoverRadius: 3, pointHitRadius: 8, spanGaps: false }] }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 4, maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 4 } } } } });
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
    this.state.set('loading'); this.data.set(null);
    try {
      const token = getShellAuthContext().accessToken;
      const base = environment.production ? environment.apiUrl : 'http://localhost:5001/api/dashboard-apbn-catalogue';
      const response = await fetch(`${base.replace(/\/+$/, '')}/makroekonomi/moneter-kurs`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: request.signal, credentials: 'omit',
      });
      if (!response.ok) throw new Error('Request failed');
      const body = await response.json();
      const data = body?.success ? parseMonetaryResponse(body.data) : null;
      if (!data) throw new Error('Invalid response');
      if (request.signal.aborted) return;
      this.data.set(data);
      const complete = data.metrics.every(item => item.value !== null) && data.exchange.length > 0 && data.rate.length > 0;
      this.state.set(!data.metrics.some(item => item.value !== null) && !data.exchange.length && !data.rate.length ? 'empty' : complete ? 'ready' : 'partial');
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
  selectSeries(series: 'exchange' | 'rate'): void { this.series.set(series); this.updateChart(); }
  selectCount(count: number): void { this.count.set(count); this.updateChart(); }
  private updateChart(): void {
    if (!this.chart) return;
    this.chart.data.labels = this.rows().map(row => displayDate(row.date));
    const dataset = this.chart.data.datasets[0];
    dataset.data = this.rows().map(row => row.value);
    dataset.label = this.series() === 'exchange' ? 'JISDOR (Rp/USD)' : 'BI-Rate (%)';
    dataset.borderColor = this.series() === 'exchange' ? '#174b78' : '#a16207';
    dataset.backgroundColor = dataset.borderColor;
    dataset.stepped = this.series() === 'rate' ? 'after' : false;
    this.chart.update();
  }
}
