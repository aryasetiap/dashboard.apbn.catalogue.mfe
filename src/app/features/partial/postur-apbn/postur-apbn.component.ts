import { CommonModule } from '@angular/common';
import { HttpBackend, HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent } from '@danarakca/keu-ui';
import { environment } from '../../../../environments/environment';
import { getShellAuthContext } from '../../../core/auth/shell-auth-context';
import { PosturData, PosturDetailRow, formatPostur, parsePostur, parsePosturSummary } from './postur-apbn.model';

const API_URL = 'https://demo-coreapbn.kemenkeu.go.id/api/ag-dipa/api/dashboard-i-account/i-account';
type State = 'loading' | 'ready' | 'empty' | 'no-token' | 'unauthorized' | 'error';

@Component({
  selector: 'app-postur-apbn', standalone: true,
  imports: [CommonModule, KeuButtonComponent, KeuIconComponent, KeuModalComponent],
  templateUrl: './postur-apbn.component.html', styleUrl: './postur-apbn.component.scss',
})
export class PosturApbnComponent {
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private lastFocus: HTMLElement | null = null;
  private requestId = 0;
  readonly state = signal<State>('loading');
  readonly data = signal<PosturData | null>(null);
  readonly isOpen = signal(false);
  readonly canViewDetails = signal(false);
  readonly rows = computed(() => {
    const data = this.data();
    return data?.rows ?? [];
  });
  readonly format = formatPostur;

  constructor() { this.load(); }
  load(): void {
    const id = ++this.requestId;
    const token = getShellAuthContext().accessToken;
    this.data.set(null);
    this.isOpen.set(false);
    this.canViewDetails.set(false);
    if (!token) { this.state.set('no-token'); return; }
    this.state.set('loading');
    const headers = { Authorization: `Bearer ${token}` };
    const base = `${environment.apiUrl.replace(/\/+$/, '')}/postur-apbn`;
    this.http.get<{ success: boolean }>(`${base}/akses-atasan`, { headers, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        if (id !== this.requestId) return;
        if (!response?.success) { this.state.set('error'); return; }
        const now = new Date();
        const year = String(now.getFullYear());
        const date = `${year}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        this.http.get<unknown>(API_URL, { params: { thang: year, tglpost: date }, headers, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: result => {
            if (id !== this.requestId) return;
            try {
              const data = parsePostur(result, year);
              this.data.set(data); this.canViewDetails.set(!!data); this.state.set(data ? 'ready' : 'empty');
            } catch { this.state.set('error'); }
          },
          error: error => this.handleError(error, id),
        });
      },
      error: (error: HttpErrorResponse) => {
        if (id !== this.requestId) return;
        if (error.status !== 403) { this.handleError(error, id); return; }
        this.http.get<{ success: boolean; data: { snapshot: unknown } }>(base, { headers, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: response => {
            if (id !== this.requestId) return;
            if (!response?.success || !response.data) { this.state.set('error'); return; }
            try {
              const data = response.data.snapshot == null ? null : parsePosturSummary(response.data.snapshot);
              this.data.set(data); this.state.set(data ? 'ready' : 'empty');
            } catch { this.state.set('error'); }
          },
          error: failure => this.handleError(failure, id),
        });
      },
    });
  }
  private handleError(error: HttpErrorResponse, id: number): void {
    if (id === this.requestId) this.state.set(error.status === 401 || error.status === 403 ? 'unauthorized' : 'error');
  }
  @HostListener('window:shell:permissions-loaded') onPermissionsLoaded(): void { if (this.state() === 'no-token') this.load(); }
  row(key: string): PosturDetailRow | undefined { return this.rows().find(item => item.key === key); }
  width(percent: number): number { return Math.min(100, Math.max(0, percent)); }
  percentage(row: PosturDetailRow | undefined): string { return !row || row.apbn === 0 || row.apbn === null ? '—' : this.format(row.percent); }
  value(value: number | null | undefined, decimals = 1): string { return this.format(value ?? null, decimals); }
  open(): void {
    if (!this.canViewDetails() || !this.data()) return;
    this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.isOpen.set(true);
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.postur-dialog .keu-modal__close')?.focus());
  }
  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    setTimeout(() => this.lastFocus?.focus());
  }
  @HostListener('document:keydown.escape') onEscape(): void { this.close(); }
  @HostListener('document:keydown.tab', ['$event']) onTab(event: Event): void {
    if (!this.isOpen()) return;
    const focusable = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('.postur-dialog [role="dialog"] button:not(:disabled), .postur-dialog [role="dialog"] [tabindex]:not([tabindex="-1"])')).filter(item => item.getClientRects().length > 0);
    if (!focusable.length) return;
    if ((event as KeyboardEvent).shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable[focusable.length - 1].focus(); }
    else if (!(event as KeyboardEvent).shiftKey && document.activeElement === focusable[focusable.length - 1]) { event.preventDefault(); focusable[0].focus(); }
  }
}
