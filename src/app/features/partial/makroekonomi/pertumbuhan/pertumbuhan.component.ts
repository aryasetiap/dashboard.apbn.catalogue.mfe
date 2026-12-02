import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { BarController, BarElement, CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { formatPercent } from '../inflasi/inflasi.model';
import { GrowthData, GrowthState, normalizeQuarters, parseGrowthResponse, quarterLabel } from './pertumbuhan.model';
import { getShellAuthContext } from '../../../../core/auth/shell-auth-context';
import { environment } from '../../../../../environments/environment';

export const PERTUMBUHAN_PREVIEW_DATA = new InjectionToken<GrowthData>('W02 development preview');
Chart.register(BarController, BarElement, CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);

@Component({ selector: 'app-pertumbuhan', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent],
  templateUrl: './pertumbuhan.component.html', styleUrl: './pertumbuhan.component.scss' })
export class PertumbuhanComponent {
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  private readonly preview = inject(PERTUMBUHAN_PREVIEW_DATA, { optional: true });
  private request?: AbortController;
  private trend: Chart<'line'> | null = null;
  private expenditureChart: Chart<'bar'> | null = null;
  readonly data = signal<GrowthData | null>(this.preview);
  readonly state = signal<GrowthState>(this.preview ? 'ready' : 'unavailable');
  readonly quarters = signal(8);
  readonly chartView = signal<'trend' | 'expenditure'>('trend');
  readonly observations = computed(() => normalizeQuarters(this.data()?.observations ?? []));
  readonly filtered = computed(() => this.observations().slice(-this.quarters()));
  readonly latest = computed(() => [...this.observations()].reverse().find(row => row.yoy !== null));
  readonly expenditureData = computed(() => {
    const data = this.data()?.expenditure;
    return data ? { ...data, components: data.components.map(item => ({ ...item,
      yoy: typeof item.yoy === 'number' && Number.isFinite(item.yoy) ? item.yoy : null })) } : null;
  });
  readonly formatPercent = formatPercent;
  readonly quarterLabel = quarterLabel;

  @ViewChild('trend') set trendCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.trend?.destroy(); this.trend = null;
    if (!element) return;
    const rows = this.filtered();
    this.trend = new Chart(element.nativeElement, { type: 'line', data: {
      labels: rows.map(row => quarterLabel(row.period)), datasets: [{ label: 'Pertumbuhan PDB riil YoY (%)',
        data: rows.map(row => row.yoy), borderColor: '#1768a6', backgroundColor: '#1768a6',
        borderWidth: 2, pointRadius: 2, spanGaps: false }],
    }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: {
      x: { grid: { display: false }, ticks: { maxTicksLimit: 4, maxRotation: 0 } },
      y: { ticks: { maxTicksLimit: 4, callback: value => `${value}%` } },
    } } });
  }

  @ViewChild('expenditure') set expenditureCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.expenditureChart?.destroy(); this.expenditureChart = null;
    const data = this.expenditureData();
    if (!element || !data) return;
    this.expenditureChart = new Chart(element.nativeElement, { type: 'bar', data: {
      labels: data.components.map(row => row.label), datasets: [{ label: 'Pertumbuhan komponen YoY (%)',
        data: data.components.map(row => row.yoy),
        backgroundColor: '#147c78', borderRadius: 3 }],
    }, options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false,
      scales: { x: { ticks: { maxTicksLimit: 4, callback: value => `${value}%` } }, y: { grid: { display: false },
        ticks: { callback(value) { const label = this.getLabelForValue(Number(value)); return this.chart.width < 380 && label.length > 18 ? `${label.slice(0, 16)}…` : label; } },
      } },
    } });
  }

  constructor() {
    if (!this.preview) void this.load();
    this.destroyRef.onDestroy(() => { this.request?.abort(); this.trend?.destroy(); this.expenditureChart?.destroy(); this.trend = null; this.expenditureChart = null; });
  }

  async load(): Promise<void> {
    this.request?.abort();
    const request = new AbortController();
    this.request = request;
    this.state.set('loading');
    this.data.set(null);
    const token = getShellAuthContext().accessToken;
    try {
      const local = !environment.production && sessionStorage.getItem('dashboardApbnUseLocalApi') === 'true';
      const base = local ? 'http://localhost:5001/api/dashboard-apbn-catalogue' : environment.apiUrl;
      const response = await fetch(`${base.replace(/\/+$/, '')}/makroekonomi/pertumbuhan`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: request.signal, credentials: 'omit',
      });
      if (!response.ok) throw new Error('Request failed');
      const body = await response.json();
      const data = body?.success ? parseGrowthResponse(body.data) : null;
      if (!data) throw new Error('Invalid response');
      if (request.signal.aborted) return;
      this.data.set(data);
      const rows = normalizeQuarters(data.observations);
      this.state.set(!rows.some(row => row.yoy !== null) ? 'empty' :
        rows.some(row => row.yoy === null) || !data.expenditure || !data.expenditure.components.length || data.expenditure.components.some(component => component.yoy === null) ? 'partial' : 'ready');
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

  selectQuarters(count: number): void {
    this.quarters.set(count);
    if (!this.trend) return;
    const rows = this.filtered();
    this.trend.data.labels = rows.map(row => quarterLabel(row.period));
    this.trend.data.datasets[0].data = rows.map(row => row.yoy);
    this.trend.update();
  }
}
