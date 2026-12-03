import { Component, DestroyRef, ElementRef, HostListener, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { SummaryData, SummaryIndicator, SummaryState, mapSummaryData, summaryIndicators, summaryValue } from './ringkasan.model';
import { getShellAuthContext } from '../../../../core/auth/shell-auth-context';
import { environment } from '../../../../../environments/environment';
import { GrowthData, parseGrowthResponse } from '../pertumbuhan/pertumbuhan.model';
import { InflationData, parseInflationResponse } from '../inflasi/inflasi.model';
import { MonetaryData, parseMonetaryResponse } from '../moneter-kurs/moneter-kurs.model';
import { CommodityData, parseCommodityResponse } from '../komoditas/komoditas.model';

@Component({ selector: 'app-ringkasan-makroekonomi', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent], templateUrl: './ringkasan.component.html', styleUrl: './ringkasan.component.scss' })
export class RingkasanComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private request?: AbortController;
  private lastFocus: HTMLElement | null = null;
  readonly data = signal<SummaryData | null>(null);
  readonly state = signal<SummaryState>('loading');
  readonly selected = signal<SummaryIndicator | null>(null);
  readonly summaryValue = summaryValue;
  indicators(): SummaryIndicator[] { return summaryIndicators(this.data()); }
  constructor() {
    void this.load();
    this.destroyRef.onDestroy(() => this.request?.abort());
  }
  async load(): Promise<void> {
    this.request?.abort();
    const request = new AbortController();
    this.request = request;
    this.state.set('loading');
    this.data.set(null);
    const base = environment.production ? environment.apiUrl : 'http://localhost:5001/api/dashboard-apbn-catalogue';
    const token = getShellAuthContext().accessToken;
    const get = async <T>(path: string, parse: (value: unknown) => T | null): Promise<T | null> => {
      try {
        const response = await fetch(`${base.replace(/\/+$/, '')}/makroekonomi/${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {}, signal: request.signal, credentials: 'omit' });
        if (!response.ok) return null;
        const body = await response.json();
        return body?.success ? parse(body.data) : null;
      } catch { return null; }
    };
    const [growth, inflation, monetary, commodities] = await Promise.all([
      get<GrowthData>('pertumbuhan', parseGrowthResponse),
      get<InflationData>('inflasi', parseInflationResponse),
      get<MonetaryData>('moneter-kurs', parseMonetaryResponse),
      get<CommodityData>('komoditas', parseCommodityResponse),
    ]);
    if (request.signal.aborted) return;
    if (!growth && !inflation && !monetary && !commodities) { this.data.set(null); this.state.set('error'); return; }
    const data = mapSummaryData(growth, inflation, monetary, commodities);
    this.data.set(data);
    this.state.set(data.indicators.some(item => item.id !== 'yield' && item.value !== null) ? 'partial' : 'empty');
  }
  open(item: SummaryIndicator): void {
    this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.selected.set(item);
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.summary-dialog .keu-modal__close')?.focus());
  }
  close(): void {
    if (!this.selected()) return;
    this.selected.set(null);
    setTimeout(() => this.lastFocus?.focus());
  }
  @HostListener('document:keydown.escape') onEscape(): void { if (this.selected()) this.close(); }
  @HostListener('document:keydown.tab', ['$event']) onTab(event: Event): void {
    if (!this.selected()) return;
    const controls = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('.summary-dialog [role="dialog"] button:not(:disabled), .summary-dialog [role="dialog"] a[href], .summary-dialog [role="dialog"] [tabindex]:not([tabindex="-1"])')).filter(item => item.getClientRects().length > 0);
    if (!controls.length) return;
    if ((event as KeyboardEvent).shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls[controls.length - 1].focus(); }
    else if (!(event as KeyboardEvent).shiftKey && document.activeElement === controls[controls.length - 1]) { event.preventDefault(); controls[0].focus(); }
  }
}
