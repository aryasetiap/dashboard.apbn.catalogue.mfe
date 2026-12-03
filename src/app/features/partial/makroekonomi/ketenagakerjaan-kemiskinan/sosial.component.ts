import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { getShellAuthContext } from '../../../../core/auth/shell-auth-context';
import { environment } from '../../../../../environments/environment';
import { SocialData, SocialState, SurveyObservation, normalizeSurveys, surveyLabel, surveyValue, parseSocialResponse } from './sosial.model';

export const SOCIAL_PREVIEW_DATA = new InjectionToken<SocialData>('W08 development preview');
Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);
@Component({ selector: 'app-ketenagakerjaan-kemiskinan', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent], templateUrl: './sosial.component.html', styleUrl: './sosial.component.scss' })
export class SosialComponent {
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  readonly selected = signal<'unemployment' | 'poverty'>('unemployment');
  private readonly preview = inject(SOCIAL_PREVIEW_DATA, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private request?: AbortController;
  private unemploymentChart: Chart<'line'> | null = null;
  private povertyChart: Chart<'line'> | null = null;
  readonly data = signal<SocialData | null>(this.preview);
  readonly state = signal<SocialState>(this.preview ? 'ready' : 'loading');
  readonly periods = signal(8);
  readonly unemployment = computed(() => normalizeSurveys(this.data()?.unemployment ?? []));
  readonly poverty = computed(() => normalizeSurveys(this.data()?.poverty ?? []));
  readonly surveyLabel = surveyLabel;
  readonly surveyValue = surveyValue;
  @ViewChild('unemploymentGraph') set unemploymentCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.unemploymentChart?.destroy(); this.unemploymentChart = element ? this.createChart(element.nativeElement, 'TPT', this.unemployment()) : null;
  }
  @ViewChild('povertyGraph') set povertyCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.povertyChart?.destroy(); this.povertyChart = element ? this.createChart(element.nativeElement, 'Penduduk miskin', this.poverty()) : null;
  }
  constructor() { if (!this.preview) void this.load(); this.destroyRef.onDestroy(() => { this.request?.abort(); this.unemploymentChart?.destroy(); this.povertyChart?.destroy(); this.unemploymentChart = null; this.povertyChart = null; }); }
  async load(): Promise<void> {
    this.request?.abort();
    const request = new AbortController(); this.request = request;
    this.state.set('loading'); this.data.set(null);
    try {
      const token = getShellAuthContext().accessToken;
      const base = environment.production ? environment.apiUrl : 'http://localhost:5001/api/dashboard-apbn-catalogue';
      const response = await fetch(`${base.replace(/\/+$/, '')}/makroekonomi/ketenagakerjaan-kemiskinan`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: request.signal, credentials: 'omit',
      });
      if (!response.ok) throw new Error('Request failed');
      const body = await response.json(); const data = body?.success ? parseSocialResponse(body.data) : null;
      if (!data) throw new Error('Invalid response');
      if (request.signal.aborted) return;
      this.data.set(data);
      const available = [data.unemployment, data.poverty].filter(rows => rows.some(row => row.value !== null)).length;
      this.state.set(available === 0 ? 'empty' : available < 2 ? 'partial' : 'ready');
      if (!data.unemployment.some(row => row.value !== null) && data.poverty.some(row => row.value !== null)) this.selected.set('poverty');
    } catch { if (!request.signal.aborted) this.state.set('error'); }
  }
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
  selectPeriods(count: number): void { this.periods.set(count); this.updateChart(this.unemploymentChart, this.unemployment()); this.updateChart(this.povertyChart, this.poverty()); }
  private createChart(canvas: HTMLCanvasElement, label: string, rows: SurveyObservation[]): Chart<'line'> {
    const filtered = rows.slice(-this.periods());
    const color = label === 'TPT' ? '#1768a6' : '#a16207';
    return new Chart(canvas, { type: 'line', data: { labels: filtered.map(row => surveyLabel(row.period)), datasets: [{ label: `${label} (%)`, data: filtered.map(row => row.value), borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: 2, spanGaps: false }] }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 4, maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 4, callback: value => surveyValue(Number(value)) } } } } });
  }
  private updateChart(chart: Chart<'line'> | null, rows: SurveyObservation[]): void {
    if (!chart) return;
    const filtered = rows.slice(-this.periods());
    chart.data.labels = filtered.map(row => surveyLabel(row.period)); chart.data.datasets[0].data = filtered.map(row => row.value); chart.update();
  }
}
