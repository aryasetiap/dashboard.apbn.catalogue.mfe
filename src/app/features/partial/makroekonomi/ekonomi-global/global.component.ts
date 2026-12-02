import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';
import { GLOBAL_COUNTRIES, GLOBAL_METRICS, GlobalData, GlobalMetricId, GlobalObservation, GlobalState, globalValue, validObservation } from './global.model';

export const GLOBAL_PREVIEW_DATA = new InjectionToken<GlobalData>('W09 development preview');
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);
@Component({ selector: 'app-ekonomi-global', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent], templateUrl: './global.component.html', styleUrl: './global.component.scss' })
export class GlobalComponent {
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  private readonly preview = inject(GLOBAL_PREVIEW_DATA, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private chart: Chart<'bar'> | null = null;
  readonly data = signal<GlobalData | null>(this.preview);
  readonly state = signal<GlobalState>(this.preview ? 'ready' : 'unavailable');
  readonly country = signal('Semua');
  readonly year = signal(2025);
  readonly metric = signal<GlobalMetricId>('growth');
  readonly countries = GLOBAL_COUNTRIES;
  readonly metrics = GLOBAL_METRICS;
  readonly columns = [{ key: 'country', header: 'Negara' }, { key: 'indicator', header: 'Indikator' }, { key: 'value', header: 'Nilai · status · vintage' }];
  readonly selectedCountries = computed(() => this.country() === 'Semua' ? this.countries : [this.country()]);
  readonly selectedMetric = computed(() => this.metrics.find(item => item.id === this.metric())!);
  readonly tableRows = computed(() => this.selectedCountries().flatMap(country => this.metrics.map(metric => {
    const row = this.findRow(country, this.year(), metric.id);
    return { country, indicator: `${metric.label} (${metric.unit})`, value: row?.value == null ? '—' : `${globalValue(row.value)} · ${row.status} · ${this.data()?.example ? '2026' : row.vintage || 'vintage belum tersedia'}` };
  })));
  readonly comparison = computed(() => this.selectedCountries().map(country => ({ country, row: this.findRow(country, this.year(), this.metric()) })));
  readonly history = computed(() => this.selectedCountries().flatMap(country => [2024, 2025, 2026].map(year => ({ country, year, row: this.findRow(country, year, this.metric()) }))));
  readonly globalValue = globalValue;
  findRow(country: string, year: number, metric: GlobalMetricId): GlobalObservation | undefined {
    return (this.data()?.observations ?? []).map(row => validObservation(row, country, year, metric)).find(row => row !== undefined);
  }
  @ViewChild('comparisonChart') set chartCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.chart?.destroy(); this.chart = null;
    if (!element) return;
    this.chart = new Chart(element.nativeElement, { type: 'bar', data: { labels: [], datasets: [{ label: '', data: [], backgroundColor: [] }] }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: { x: { grid: { display: false }, ticks: { maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 4 } } } } });
    this.updateChart();
  }
  constructor() { this.destroyRef.onDestroy(() => { this.chart?.destroy(); this.chart = null; }); }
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
  selectCountry(country: string): void { this.country.set(country); this.updateChart(); }
  selectYear(year: number): void { this.year.set(year); this.updateChart(); }
  selectMetric(metric: GlobalMetricId): void { this.metric.set(metric); this.updateChart(); }
  private updateChart(): void {
    if (!this.chart) return;
    const items = this.comparison();
    this.chart.data.labels = items.map(item => item.country);
    this.chart.data.datasets[0].data = items.map(item => item.row?.value ?? null);
    this.chart.data.datasets[0].backgroundColor = items.map(item => item.row?.status === 'proyeksi' ? '#9db9d3' : item.row?.status === 'estimasi' ? '#a76b13' : '#1768a6');
    this.chart.data.datasets[0].label = `${this.selectedMetric().label} (${this.selectedMetric().unit}) · ${this.year()}`;
    this.chart.update();
  }
}
