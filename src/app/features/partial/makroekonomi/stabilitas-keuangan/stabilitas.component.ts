import { Component, DestroyRef, ElementRef, HostListener, InjectionToken, ViewChild, computed, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js';
import { MonetaryObservation, displayDate, displayNumber, normalizeObservations } from '../moneter-kurs/moneter-kurs.model';
import { filterMonths } from '../moneter-as/moneter-as.model';
import { StabilityData, StabilitySeries, StabilityState } from './stabilitas.model';

export const STABILITY_PREVIEW_DATA = new InjectionToken<StabilityData>('W11 development preview');
Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);

@Component({ selector: 'app-stabilitas-keuangan', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent], templateUrl: './stabilitas.component.html', styleUrl: './stabilitas.component.scss' })
export class StabilitasComponent {
  private lastFocus: HTMLElement | null = null;
  @ViewChild('detailDialog', { read: ElementRef }) detailDialog?: ElementRef<HTMLElement>;
  readonly detailOpen = signal(false);
  private readonly preview = inject(STABILITY_PREVIEW_DATA, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private chart: Chart<'line'> | null = null;
  readonly data = signal<StabilityData | null>(this.preview);
  readonly state = signal<StabilityState>(this.preview ? 'ready' : 'unavailable');
  readonly selectedId = signal('kredit');
  readonly months = signal(12);
  readonly selected = computed(() => this.data()?.series.find(item => item.id === this.selectedId()));
  readonly rows = computed(() => filterMonths(this.selected()?.observations ?? [], this.months()));
  readonly displayDate = displayDate;
  readonly displayNumber = displayNumber;
  rowsFor(series: StabilitySeries): MonetaryObservation[] { return normalizeObservations(series.observations); }
  @ViewChild('trendGraph') set trendCanvas(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.chart?.destroy();
    this.chart = element ? new Chart(element.nativeElement, { type: 'line', data: { labels: [], datasets: [{ label: '', data: [], borderColor: '#1768a6', backgroundColor: '#1768a6', borderWidth: 2, pointRadius: 2, spanGaps: false }] }, options: { responsive: true, maintainAspectRatio: false, animation: false, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 4, maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 4 } } } } }) : null;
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
  selectSeries(id: string): void { this.selectedId.set(id); this.updateChart(); }
  selectMonths(months: number): void { this.months.set(months); this.updateChart(); }
  private updateChart(): void {
    if (!this.chart) return;
    const rows = this.rows();
    this.chart.data.labels = rows.map(row => displayDate(row.date));
    this.chart.data.datasets[0].data = rows.map(row => row.value);
    this.chart.data.datasets[0].label = `${this.selected()?.label ?? ''} (${this.selected()?.unit ?? ''})`;
    this.chart.data.datasets[0].stepped = this.selectedId() === 'lps';
    this.chart.update();
  }
}
