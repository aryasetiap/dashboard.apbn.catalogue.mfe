import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { Chart, LineController, LineElement, PointElement, CategoryScale, LinearScale, Tooltip } from 'chart.js';
import { changePoints, formatPercent, formatPeriod, InflationData, InflationState, normalizeObservations, parseInflationResponse } from './inflasi.model';

import { getShellAuthContext } from '../../../../core/auth/shell-auth-context';
import { environment } from '../../../../../environments/environment';

export const INFLASI_PREVIEW_DATA = new InjectionToken<InflationData>('W03 development preview');

Chart.register(LineController, LineElement, PointElement, CategoryScale, LinearScale, Tooltip);

@Component({
  selector: 'app-inflasi', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent],
  templateUrl: './inflasi.component.html', styleUrl: './inflasi.component.scss',
})
export class InflasiComponent {
  private chart: Chart<'line'> | null = null;
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  private request?: AbortController;
  private readonly preview = inject(INFLASI_PREVIEW_DATA, { optional: true });
  readonly data = signal<InflationData | null>(this.preview);
  readonly state = signal<InflationState>(this.preview ? 'ready' : 'unavailable');
  readonly months = signal(12);
  readonly observations = computed(() => normalizeObservations(this.data()?.observations ?? []));
  readonly filtered = computed(() => this.observations().slice(-this.months()));
  readonly latest = computed(() => this.observations().at(-1));
  readonly previous = computed(() => this.observations().at(-2));
  readonly yoyChange = computed(() => changePoints(this.latest()?.yoy ?? null, this.previous()?.yoy ?? null));
  readonly momChange = computed(() => changePoints(this.latest()?.mom ?? null, this.previous()?.mom ?? null));
  readonly formatPercent = formatPercent;
  readonly formatPeriod = formatPeriod;

  @ViewChild('chart') set canvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.chart?.destroy();
    this.chart = null;
    if (!element) return;
    const rows = this.filtered();
    this.chart = new Chart(element.nativeElement, {
      type: 'line', data: { labels: rows.map(row => formatPeriod(row.period)), datasets: [{
        label: 'Inflasi YoY (%)', data: rows.map(row => row.yoy), borderColor: '#b45309',
        backgroundColor: '#b45309', borderWidth: 2, pointRadius: 2, spanGaps: false,
      }] },
      options: { responsive: true, maintainAspectRatio: false, animation: false,
        scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 5, maxRotation: 0 } },
          y: { ticks: { maxTicksLimit: 4, callback: value => `${value}%` } } },
      },
    });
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
    try {
      const token = getShellAuthContext().accessToken;
      const local = !environment.production && sessionStorage.getItem('dashboardApbnUseLocalApi') === 'true';
      const base = local ? 'http://localhost:5001/api/dashboard-apbn-catalogue' : environment.apiUrl;
      const response = await fetch(`${base.replace(/\/+$/, '')}/makroekonomi/inflasi`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: request.signal, credentials: 'omit',
      });
      if (!response.ok) throw new Error('Request failed');
      const body = await response.json();
      const data = body?.success ? parseInflationResponse(body.data) : null;
      if (!data) throw new Error('Invalid response');
      if (request.signal.aborted) return;
      const rows = normalizeObservations(data.observations);
      this.data.set(data);
      this.state.set(!rows.some(row => row.yoy !== null || row.mom !== null) ? 'empty' :
        rows.some(row => row.yoy === null || row.mom === null) ? 'partial' : 'ready');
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

  selectMonths(months: number): void {
    this.months.set(months);
    if (!this.chart) return;
    const rows = this.filtered();
    this.chart.data.labels = rows.map(row => formatPeriod(row.period));
    this.chart.data.datasets[0].data = rows.map(row => row.yoy);
    this.chart.update();
  }
}
