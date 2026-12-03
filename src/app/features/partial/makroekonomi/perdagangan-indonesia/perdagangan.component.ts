import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { BarController, BarElement, CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { TradeData, TradeState, formatPeriod, formatTrade, normalizeTrade, tradeBalance, parseTradeResponse } from './perdagangan.model';
import { getShellAuthContext } from '../../../../core/auth/shell-auth-context';
import { environment } from '../../../../../environments/environment';

export const TRADE_PREVIEW_DATA = new InjectionToken<TradeData>('W05 development preview');
Chart.register(BarController, BarElement, CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);

@Component({ selector: 'app-perdagangan-indonesia', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent],
  templateUrl: './perdagangan.component.html', styleUrl: './perdagangan.component.scss' })
export class PerdaganganComponent {
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  private readonly preview = inject(TRADE_PREVIEW_DATA, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private request?: AbortController;
  private bars: Chart<'bar'> | null = null;
  private line: Chart<'line'> | null = null;
  readonly data = signal<TradeData | null>(this.preview);
  readonly state = signal<TradeState>(this.preview ? 'ready' : 'loading');
  readonly months = signal(12);
  readonly chartView = signal<'trade' | 'balance'>('trade');
  readonly observations = computed(() => normalizeTrade(this.data()?.observations ?? []));
  readonly filtered = computed(() => this.observations().slice(-this.months()));
  readonly latest = computed(() => this.observations().at(-1));
  readonly formatPeriod = formatPeriod;
  readonly formatTrade = formatTrade;
  readonly tradeBalance = tradeBalance;

  @ViewChild('bars') set barsCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.bars?.destroy(); this.bars = null;
    if (!element) return;
    this.bars = new Chart(element.nativeElement, { type: 'bar', data: { labels: [], datasets: [
      { label: 'Ekspor', data: [], backgroundColor: '#147c78' },
      { label: 'Impor', data: [], backgroundColor: '#b45309' },
    ] }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: {
      x: { grid: { display: false }, ticks: { maxTicksLimit: 6, maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 4 } },
    } } });
    this.updateCharts();
  }
  @ViewChild('line') set lineCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.line?.destroy(); this.line = null;
    if (!element) return;
    this.line = new Chart(element.nativeElement, { type: 'line', data: { labels: [], datasets: [
      { label: 'Neraca perdagangan', data: [], borderColor: '#1768a6', borderWidth: 2, pointRadius: 2, spanGaps: false },
    ] }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: {
      x: { grid: { display: false }, ticks: { maxTicksLimit: 6, maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 4 } },
    } } });
    this.updateCharts();
  }
  constructor() { if (!this.preview) void this.load(); this.destroyRef.onDestroy(() => { this.request?.abort(); this.bars?.destroy(); this.line?.destroy(); this.bars = null; this.line = null; }); }
  async load(): Promise<void> {
    this.request?.abort(); const request = new AbortController(); this.request = request;
    this.state.set('loading'); this.data.set(null);
    try {
      const token = getShellAuthContext().accessToken;
      const base = environment.production ? environment.apiUrl : 'http://localhost:5001/api/dashboard-apbn-catalogue';
      const response = await fetch(`${base.replace(/\/+$/, '')}/makroekonomi/perdagangan-indonesia`, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: request.signal, credentials: 'omit' });
      if (!response.ok) throw new Error('Request failed');
      const body = await response.json(); const data = body?.success ? parseTradeResponse(body.data) : null;
      if (!data) throw new Error('Invalid response');
      if (request.signal.aborted) return;
      this.data.set(data);
      const latest = normalizeTrade(data.observations).at(-1);
      this.state.set(!latest ? 'empty' : latest.exports == null || latest.imports == null || tradeBalance(latest) == null || data.details.some(item => item.value == null) ? 'partial' : 'ready');
      this.updateCharts();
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
  selectMonths(months: number): void { this.months.set(months); this.updateCharts(); }
  private updateCharts(): void {
    const rows = this.filtered();
    if (this.bars) {
      this.bars.data.labels = rows.map(row => formatPeriod(row.period));
      this.bars.data.datasets[0].data = rows.map(row => row.exports);
      this.bars.data.datasets[1].data = rows.map(row => row.imports);
      this.bars.update();
    }
    if (this.line) {
      this.line.data.labels = rows.map(row => formatPeriod(row.period));
      this.line.data.datasets[0].data = rows.map(row => tradeBalance(row));
      this.line.update();
    }
  }
}
