import { Component, ElementRef, HostListener, InjectionToken, inject, signal } from '@angular/core';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { SummaryData, SummaryIndicator, SummaryState, summaryIndicators, summaryValue } from './ringkasan.model';

export const SUMMARY_PREVIEW_DATA = new InjectionToken<SummaryData>('W01 development preview');
@Component({ selector: 'app-ringkasan-makroekonomi', standalone: true, imports: [KeuButtonComponent, KeuIconComponent, KeuModalComponent], templateUrl: './ringkasan.component.html', styleUrl: './ringkasan.component.scss' })
export class RingkasanComponent {
  private readonly preview = inject(SUMMARY_PREVIEW_DATA, { optional: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private lastFocus: HTMLElement | null = null;
  readonly data = signal<SummaryData | null>(this.preview);
  readonly state = signal<SummaryState>(this.preview ? 'ready' : 'unavailable');
  readonly selected = signal<SummaryIndicator | null>(null);
  readonly summaryValue = summaryValue;
  indicators(): SummaryIndicator[] { return summaryIndicators(this.data()); }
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
