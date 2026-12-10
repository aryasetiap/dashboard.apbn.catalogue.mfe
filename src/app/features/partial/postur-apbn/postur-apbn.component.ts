import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpBackend, HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, HostListener, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { KeuButtonComponent, KeuIconComponent, KeuModalComponent, KeuInputComponent, KeuTextareaComponent, KeuDatepickerComponent } from '@danarakca/keu-ui';
import { environment } from '../../../../environments/environment';
import { getShellAuthContext } from '../../../core/auth/shell-auth-context';
import { PosturData, PosturDetailRow, formatPostur, parsePostur, parsePosturSummary } from './postur-apbn.model';

const API_URL = 'https://demo-coreapbn.kemenkeu.go.id/api/ag-dipa/api/dashboard-i-account/i-account';
type State = 'loading' | 'ready' | 'empty' | 'no-token' | 'unauthorized' | 'error';

@Component({
  selector: 'app-postur-apbn', standalone: true,
  imports: [CommonModule, FormsModule, KeuButtonComponent, KeuIconComponent, KeuModalComponent, KeuInputComponent, KeuTextareaComponent, KeuDatepickerComponent],
  templateUrl: './postur-apbn.component.html', styleUrl: './postur-apbn.component.scss',
})
export class PosturApbnComponent {
  @ViewChild(KeuDatepickerComponent) private editDatepicker?: KeuDatepickerComponent;
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private lastFocus: HTMLElement | null = null;
  private requestId = 0;
  readonly state = signal<State>('loading');
  readonly data = signal<PosturData | null>(null);
  readonly isOpen = signal(false);
  readonly canEdit = signal(false);
  readonly editOpen = signal(false);
  readonly editLoading = signal(false);
  readonly editError = signal('');
  editValues: Record<string, string> = {};
  editVersion = 0;
  readonly noteMaxLength = 120;
  readonly editFields = [
    { key: 'tanggal', label: 'Tanggal data', type: 'date' },
    { key: 'tahunAnggaran', label: 'Tahun anggaran', type: 'number' },
    { key: 'pendapatanApbn', label: 'APBN pendapatan (triliun rupiah)', type: 'number' },
    { key: 'pendapatanRealisasi', label: 'Realisasi pendapatan (triliun rupiah)', type: 'number' },
    { key: 'pendapatanCatatan', label: 'Catatan pendapatan', type: 'note' },
    { key: 'belanjaApbn', label: 'APBN belanja (triliun rupiah)', type: 'number' },
    { key: 'belanjaRealisasi', label: 'Realisasi belanja (triliun rupiah)', type: 'number' },
    { key: 'belanjaCatatan', label: 'Catatan belanja', type: 'note' },
    { key: 'keseimbanganPrimer', label: 'Keseimbangan primer (triliun rupiah)', type: 'number' },
    { key: 'keseimbanganCatatan', label: 'Catatan keseimbangan primer', type: 'note' },
    { key: 'surplusDefisit', label: 'Surplus / defisit (triliun rupiah)', type: 'number' },
    { key: 'defisitCatatan', label: 'Catatan surplus / defisit', type: 'note' },
    { key: 'persenPdb', label: '% terhadap PDB', type: 'number' },
    { key: 'pdbCatatan', label: 'Catatan PDB', type: 'note' },
  ];
  readonly editGroups = [
    { fields: this.editFields.slice(0, 2) },
    { fields: this.editFields.slice(2, 5) },
    { fields: this.editFields.slice(5, 8) },
    { fields: this.editFields.slice(8, 10) },
    { fields: this.editFields.slice(10, 12) },
    { fields: this.editFields.slice(12, 14) },
  ];
  readonly canViewDetails = signal(false);
  readonly isSummary = signal(false);
  readonly leaderNotes = signal<Record<string, string | null>>({});
  readonly leaderNotesUnavailable = signal(false);
  readonly detailData = signal<PosturData | null>(null);
  readonly detailState = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  private detailRequestId = 0;
  readonly rows = computed(() => {
    const data = this.data();
    const notes = this.leaderNotes();
    return data?.rows.map(row => row.key in notes ? { ...row, catatan: notes[row.key] } : row) ?? [];
  });
  readonly format = formatPostur;

  constructor() { this.load(); }
  ngAfterViewInit(): void {
    const host = this.host.nativeElement;
    const closeCalendar = (event: PointerEvent) => this.onEditPointerDown(event);
    host.addEventListener('pointerdown', closeCalendar, true);
    this.destroyRef.onDestroy(() => host.removeEventListener('pointerdown', closeCalendar, true));
  }
  onEditPointerDown(event: PointerEvent): void {
    if (!this.editOpen() || !this.editDatepicker?.dropdownOpen) return;
    const datepicker = this.host.nativeElement.querySelector('keu-datepicker');
    if (datepicker && !event.composedPath().includes(datepicker)) this.editDatepicker.closeDropdown();
  }
  load(): void {
    const id = ++this.requestId;
    ++this.detailRequestId;
    this.data.set(null); this.detailData.set(null); this.isOpen.set(false);
    this.canViewDetails.set(false); this.canEdit.set(false); this.isSummary.set(false);
    this.leaderNotes.set({}); this.leaderNotesUnavailable.set(false);
    const token = getShellAuthContext().accessToken;
    if (!token) { this.state.set('no-token'); return; }
    this.state.set('loading');
    const headers = { Authorization: `Bearer ${token}` };
    const base = `${this.apiBase}/postur-apbn`;
    this.http.get<{ success: boolean }>(`${base}/akses-admin`, { headers, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        if (id !== this.requestId) return;
        if (!response?.success) { this.state.set('error'); return; }
        this.canEdit.set(true); this.canViewDetails.set(true); this.loadSummary(id, headers);
      },
      error: (error: HttpErrorResponse) => {
        if (id !== this.requestId) return;
        if (error.status !== 403) { this.handleError(error, id); return; }
        this.http.get<{ success: boolean }>(`${base}/akses-atasan`, { headers, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
          next: response => {
            if (id !== this.requestId) return;
            if (!response?.success) { this.state.set('error'); return; }
            this.canViewDetails.set(true); this.loadLeaderPreview(id, headers); this.loadLeaderNotes(id, headers);
          },
          error: (failure: HttpErrorResponse) => {
            if (id !== this.requestId) return;
            if (failure.status === 403) this.loadSummary(id, headers);
            else this.handleError(failure, id);
          },
        });
      },
    });
  }
  private loadSummary(id: number, headers: Record<string, string> = {}): void {
    this.isSummary.set(true);
    this.http.get<{ success: boolean; data: { snapshot: unknown } }>(`${this.apiBase}/postur-apbn`, { headers, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        if (id !== this.requestId) return;
        if (!response?.success || !response.data) { this.state.set('error'); return; }
        try {
          const data = response.data.snapshot == null ? null : parsePosturSummary(response.data.snapshot);
          this.data.set(data); this.state.set(data ? 'ready' : 'empty');
        } catch { this.state.set('error'); }
      },
      error: error => this.handleError(error, id),
    });
  }
  private loadLeaderNotes(id: number, headers: Record<string, string> = {}): void {
    this.http.get<{ success: boolean; data: { snapshot: unknown } }>(`${this.apiBase}/postur-apbn`, { headers, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        if (id !== this.requestId) return;
        try {
          if (!response?.success || !response.data?.snapshot) throw new Error('Notes unavailable');
          const rows = parsePosturSummary(response.data.snapshot).rows;
          this.leaderNotes.set(Object.fromEntries(rows.map(row => [row.key, row.catatan ?? null])));
        } catch { this.leaderNotesUnavailable.set(true); }
      },
      error: () => { if (id === this.requestId) this.leaderNotesUnavailable.set(true); },
    });
  }
  private loadLeaderPreview(id: number, headers: Record<string, string>): void {
    const now = new Date();
    const year = String(now.getFullYear());
    const date = `${year}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    this.http.get<unknown>(API_URL, { params: { thang: year, tglpost: date }, headers, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => {
        if (id !== this.requestId) return;
        try {
          const data = parsePostur(result, year);
          this.data.set(data); this.detailData.set(data); this.state.set(data ? 'ready' : 'empty');
        } catch { this.state.set('error'); }
      },
      error: error => this.handleError(error, id),
    });
  }
  private get apiBase(): string { return environment.apiUrl.replace(/\/+$/, ''); }
  openEdit(): void {
    if (!this.canEdit()) return;
    this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.editOpen.set(true);
    this.loadEdit();
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.postur-edit-dialog .keu-modal__close')?.focus());
  }
  loadEdit(): void {
    this.editLoading.set(true); this.editError.set(''); this.editVersion = 0;
    const token = getShellAuthContext().accessToken;
    this.http.get<{ success: boolean; data: { snapshot: Record<string, unknown> | null } }>(`${this.apiBase}/postur-apbn`, { headers: { Authorization: `Bearer ${token}` }, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        this.editLoading.set(false);
        const snapshot = response?.data?.snapshot;
        if (!response?.success || !snapshot || typeof snapshot['versi'] !== 'number') { this.editError.set('Data ringkasan belum tersedia.'); return; }
        this.editVersion = snapshot['versi'];
        this.editValues = Object.fromEntries(this.editFields.map(field => [field.key, snapshot[field.key] == null ? '' : String(snapshot[field.key])]));
      },
      error: () => { this.editLoading.set(false); this.editError.set('Data ringkasan belum dapat dimuat.'); },
    });
  }
  saveEdit(): void {
    if (!this.editVersion || this.editLoading()) return;
    const values: Record<string, string | number | null> = { versi: this.editVersion };
    for (const field of this.editFields) {
      const value = this.editValues[field.key]?.trim() ?? '';
      if (field.type === 'note' && (this.editValues[field.key]?.length ?? 0) > this.noteMaxLength) { this.editError.set(`${field.label} maksimal ${this.noteMaxLength} karakter.`); return; }
      if (field.type === 'number') {
        if (value && !Number.isFinite(Number(value))) { this.editError.set(`Nilai ${field.label} tidak valid.`); return; }
        values[field.key] = value ? Number(value) : null;
      } else values[field.key] = value || null;
    }
    if (!values['tanggal'] || !values['tahunAnggaran']) { this.editError.set('Tanggal dan tahun anggaran wajib diisi.'); return; }
    this.editLoading.set(true); this.editError.set('');
    this.http.put(`${this.apiBase}/postur-apbn`, values, { headers: { Authorization: `Bearer ${getShellAuthContext().accessToken}` }, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { this.editLoading.set(false); this.closeEdit(); this.load(); },
      error: (error: HttpErrorResponse) => { this.editLoading.set(false); this.editError.set(error.status === 409 ? 'Data telah berubah. Muat ulang sebelum menyimpan.' : error.status === 400 ? 'Periksa kembali tanggal, tahun, dan nilai yang diisi.' : 'Data belum dapat disimpan.'); },
    });
  }
  closeEdit(): void {
    if (this.editLoading()) return;
    this.editOpen.set(false); setTimeout(() => this.lastFocus?.focus());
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
    if (!this.canViewDetails()) return;
    this.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.isOpen.set(true);
    if (this.detailData()) this.detailState.set('ready');
    else this.loadDetails();
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.postur-dialog .keu-modal__close')?.focus());
  }
  loadDetails(): void {
    if (!this.canViewDetails()) return;
    const id = ++this.detailRequestId;
    this.detailState.set('loading');
    const now = new Date();
    const year = String(now.getFullYear());
    const date = `${year}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    this.http.get<unknown>(API_URL, { params: { thang: year, tglpost: date }, headers: { Authorization: `Bearer ${getShellAuthContext().accessToken}` }, withCredentials: false }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => {
        if (id !== this.detailRequestId) return;
        try { const data = parsePostur(result, year); this.detailData.set(data); this.detailState.set(data ? 'ready' : 'empty'); }
        catch { this.detailState.set('error'); }
      },
      error: () => { if (id === this.detailRequestId) this.detailState.set('error'); },
    });
  }
  close(): void {
    if (!this.isOpen()) return;
    ++this.detailRequestId;
    this.isOpen.set(false);
    setTimeout(() => this.lastFocus?.focus());
  }
  @HostListener('document:keydown.escape') onEscape(): void {
    if (this.editOpen() && this.editDatepicker?.dropdownOpen) { this.editDatepicker.closeDropdown(); return; }
    if (this.editOpen()) this.closeEdit(); else this.close();
  }
  @HostListener('document:keydown.tab', ['$event']) onTab(event: Event): void {
    if (!this.isOpen() && !this.editOpen()) return;
    const selector = this.editOpen() ? '.postur-edit-dialog' : '.postur-dialog';
    const focusable = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>(`${selector} [role="dialog"] button:not(:disabled), ${selector} [role="dialog"] input:not(:disabled), ${selector} [role="dialog"] textarea:not(:disabled), ${selector} [role="dialog"] [tabindex]:not([tabindex="-1"])`)).filter(item => item.getClientRects().length > 0);
    if (!focusable.length) return;
    if ((event as KeyboardEvent).shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable[focusable.length - 1].focus(); }
    else if (!(event as KeyboardEvent).shiftKey && document.activeElement === focusable[focusable.length - 1]) { event.preventDefault(); focusable[0].focus(); }
  }
}
