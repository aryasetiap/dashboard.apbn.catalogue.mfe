import '@angular/compiler';
import { HttpBackend, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { DestroyRef, ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { BehaviorSubject, Subject, of, throwError } from 'rxjs';
import { PermissionService } from '../../../core/permissions/permission.service';
import { afterEach, describe, expect, it, vi } from 'vitest';
import fixture from './postur-apbn.fixture.json';
import agDipaFixture from './postur-apbn-ag-dipa.fixture.json';
import { PosturApbnComponent } from './postur-apbn.component';
import { formatPostur, parsePostur } from './postur-apbn.model';

function createComponent(handle: ReturnType<typeof vi.fn>): PosturApbnComponent {
  const permissions$ = new BehaviorSubject(new Set<string>());
  const injector = Injector.create({ providers: [
    { provide: PermissionService, useValue: { permissions$, hasPermission: (name: string) => permissions$.value.has(name) } },
    { provide: HttpBackend, useValue: { handle } },
    { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
    { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
  ] });
  return runInInjectionContext(injector, () => new PosturApbnComponent());
}
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('Postur APBN i-account', () => {
  it.each([
    ['dev-satu.kemenkeu.go.id', 'demo-coreapbn.kemenkeu.go.id'],
    ['demo-coreapbn.kemenkeu.go.id', 'demo-coreapbn.kemenkeu.go.id'],
    ['satu.kemenkeu.go.id', 'coreapbn.kemenkeu.go.id'],
    ['coreapbn.kemenkeu.go.id', 'coreapbn.kemenkeu.go.id'],
  ])('routes %s to %s', (hostname, apiHost) => {
    vi.stubGlobal('window', { location: { hostname }, env: { dashboardApbnCatalogueApiUrl: 'https://incorrect.example' }, __shellAuthContext: { accessToken: 'example' } });
    const handle = vi.fn().mockReturnValue(of(new HttpResponse({ body: { success: true, data: { snapshot: null } } })));
    createComponent(handle);
    expect(handle.mock.calls[0][0].url).toBe(`https://${apiHost}/api/dashboard-apbn-catalogue/postur-apbn`);
  });
  it('maps the supplied 30 November response through the existing detail rows', () => {
    const data = parsePostur(agDipaFixture, '2026')!;
    const row = (key: string) => data.rows.find(item => item.key === key)!;
    expect(data.asOfDate).toBe('30 November 2026');
    expect(formatPostur(row('A_pendapatan_negara').realisasi)).toBe('2.882,9');
    expect(formatPostur(row('B_belanja_negara').realisasi)).toBe('3.375,5');
    expect(formatPostur(row('C_keseimbangan_primer').realisasi)).toBe('53,6');
    expect(formatPostur(row('D_surplus_defisit').realisasi)).toBe('(492,6)');
    expect(formatPostur(row('D_pct_thd_pdb').realisasi, 2)).toBe('(1,91)');
    expect(row('D_pct_thd_pdb').percent).toBeNull();
    expect(data.rows).toHaveLength(14);
    expect(data.rows.at(-1)?.key).toBe('D_pct_thd_pdb');
  });
  it('maps the supplied data, converts rupiah, preserves PDB and formats values', () => {
    const data = parsePostur(fixture)!;
    const row = (key: string) => data.rows.find(item => item.key === key)!;
    expect(data.asOfDate).toBe('25 November 2026');
    expect(formatPostur(row('A_pendapatan_negara').realisasi)).toBe('2.814,1');
    expect(formatPostur(row('B_belanja_negara').realisasi)).toBe('3.287,3');
    expect(formatPostur(row('C_keseimbangan_primer').realisasi)).toBe('69,2');
    expect(formatPostur(row('D_surplus_defisit').realisasi)).toBe('(473,2)');
    expect(formatPostur(row('D_pct_thd_pdb').realisasi, 2)).toBe('(1,84)');
    expect(row('D_pct_thd_pdb').percent).toBeNull();
    expect(formatPostur(row('i_1_penerimaan_pajak').apbn)).toBe('2.601,2');
    expect(formatPostur(row('i_2_kepabeanan_cukai').apbn)).toBe('92,5');
    expect(data.rows.at(-1)?.key).toBe('D_pct_thd_pdb');
    expect(data.rows.some(item => item.key.startsWith('E_') || item.key.includes('silpa'))).toBe(false);
  });
  it('handles incomplete and invalid data, safe integers, date, stale and missing pagu', () => {
    expect(formatPostur(null)).toBe('—');
    expect(() => parsePostur({ ...fixture, status: 'failed' })).toThrow();
    expect(() => parsePostur({ ...fixture, as_of: '2026-02-31' })).toThrow();
    expect(parsePostur({ ...fixture, data: { 2026: null } })).toBeNull();
    const sample = structuredClone(fixture);
    sample.data['2026'].i_1_penerimaan_pajak.apbn = Number.MAX_SAFE_INTEGER + 1;
    sample.source['2026'].pagu_excel_loaded = false;
    sample.cache.stale = true;
    const data = parsePostur(sample)!;
    expect(data.rows.find(row => row.key === 'i_1_penerimaan_pajak')?.apbn).toBeNull();
    expect(data.warnings).toHaveLength(2);
    const missing = structuredClone(fixture);
    missing.source['2026'].pagu_excel_missing_keys = ['ii_pnbp'] as never[];
    expect(parsePostur(missing)?.warnings).toContain('Data pagu APBN belum lengkap.');
    expect(parsePostur({ ...fixture, as_of: '2024-02-29' })?.asOfDate).toBe('29 Februari 2024');
  });
  it('switches views when shell permissions change and ignores stale responses', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 30));
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    const permissions$ = new BehaviorSubject(new Set<string>());
    const pending = new Subject<HttpResponse<unknown>>();
    const calls: string[] = [];
    const snapshot = { success: true, data: { snapshot: { versi: 1, tanggal: '2026-11-30', tahunAnggaran: 2026, pendapatanRealisasi: 42 } } };
    const injector = Injector.create({ providers: [
      { provide: PermissionService, useValue: { permissions$, hasPermission: (name: string) => permissions$.value.has(name) } },
      { provide: HttpBackend, useValue: { handle: (request: { url: string }) => { calls.push(request.url); return request.url.endsWith('/postur-apbn') ? of(new HttpResponse({ body: snapshot })) : pending; } } },
      { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
    ] });
    const component = runInInjectionContext(injector, () => new PosturApbnComponent());
    expect(component.canViewDetails()).toBe(false);
    expect(component.row('A_pendapatan_negara')?.realisasi).toBe(42);
    permissions$.next(new Set(['dashboard-apbn-catalogue:postur-apbn:view-atasan']));
    expect(component.canViewDetails()).toBe(true);
    expect(component.canEdit()).toBe(false);
    component.isOpen.set(true);
    permissions$.next(new Set(['dashboard-apbn-catalogue:postur-apbn:administrator', 'dashboard-apbn-catalogue:postur-apbn:view-atasan']));
    expect(component.canEdit()).toBe(true);
    expect(component.isSummary()).toBe(true);
    expect(component.isOpen()).toBe(false);
    pending.next(new HttpResponse({ body: fixture }));
    expect(component.row('A_pendapatan_negara')?.realisasi).toBe(42);
    expect(calls.every(url => !url.includes('/akses-'))).toBe(true);
    permissions$.next(new Set());
    expect(component.canEdit()).toBe(false);
    expect(component.canViewDetails()).toBe(false);
  });
  it('loads leader figures from AG-DIPA and notes from the snapshot', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 30));
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    const permissions$ = new BehaviorSubject(new Set(['dashboard-apbn-catalogue:postur-apbn:view-atasan']));
    const handle = vi.fn().mockImplementation((request: { url: string }) => of(new HttpResponse({ body: request.url.endsWith('/postur-apbn')
      ? { success: true, data: { snapshot: { tanggal: '2026-11-30', tahunAnggaran: 2026, pendapatanCatatan: 'Insight' } } }
      : agDipaFixture })));
    const injector = Injector.create({ providers: [
      { provide: PermissionService, useValue: { permissions$, hasPermission: (name: string) => permissions$.value.has(name) } },
      { provide: HttpBackend, useValue: { handle } },
      { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
    ] });
    const component = runInInjectionContext(injector, () => new PosturApbnComponent());
    expect(component.row('A_pendapatan_negara')?.realisasi).toBe(parsePostur(agDipaFixture)?.rows[0].realisasi);
    expect(component.row('A_pendapatan_negara')?.catatan).toBe('Insight');
    expect(component.canEdit()).toBe(false);
    expect(component.canViewDetails()).toBe(true);
  });
  it('allows administrators to edit and reports update conflicts', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    const permissions$ = new BehaviorSubject(new Set(['dashboard-apbn-catalogue:postur-apbn:administrator']));
    const handle = vi.fn().mockImplementation((request: { method: string }) => request.method === 'PUT'
      ? throwError(() => new HttpErrorResponse({ status: 409 }))
      : of(new HttpResponse({ body: { success: true, data: { snapshot: { versi: 3, tanggal: '2026-12-09', tahunAnggaran: 2026, pendapatanRealisasi: 80 } } } })));
    const injector = Injector.create({ providers: [
      { provide: PermissionService, useValue: { permissions$, hasPermission: (name: string) => permissions$.value.has(name) } },
      { provide: HttpBackend, useValue: { handle } },
      { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
    ] });
    const component = runInInjectionContext(injector, () => new PosturApbnComponent());
    component.openEdit();
    expect(component.editVersion).toBe(3);
    component.editValues['pendapatanRealisasi'] = '85.5';
    component.saveEdit();
    expect(handle.mock.calls.find(call => call[0].method === 'PUT')?.[0].body.pendapatanRealisasi).toBe(85.5);
    expect(component.editError()).toContain('Muat ulang');
  });
  it('loads when the shell supplies a token and reports authorization errors', () => {
    const context = { accessToken: null as string | null };
    vi.stubGlobal('window', { __shellAuthContext: context });
    const permissions$ = new BehaviorSubject(new Set<string>());
    const handle = vi.fn().mockReturnValue(throwError(() => new HttpErrorResponse({ status: 403 })));
    const injector = Injector.create({ providers: [
      { provide: PermissionService, useValue: { permissions$, hasPermission: (name: string) => permissions$.value.has(name) } },
      { provide: HttpBackend, useValue: { handle } },
      { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
    ] });
    const component = runInInjectionContext(injector, () => new PosturApbnComponent());
    expect(component.state()).toBe('no-token');
    expect(handle).not.toHaveBeenCalled();
    context.accessToken = 'example'; permissions$.next(new Set());
    expect(component.state()).toBe('unauthorized');
    expect(handle.mock.calls[0][0].headers.get('Authorization')).toBe('Bearer example');
  });
  it('groups each edit field once and closes the calendar before the edit dialog', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: null } });
    const component = createComponent(vi.fn());
    expect(component.editGroups.flatMap(group => group.fields.map(field => field.key))).toEqual(component.editFields.map(field => field.key));
    const closeDropdown = vi.fn();
    (component as unknown as { editDatepicker: unknown }).editDatepicker = { dropdownOpen: true, closeDropdown };
    component.editOpen.set(true);
    component.onEscape();
    expect(closeDropdown).toHaveBeenCalledOnce();
    expect(component.editOpen()).toBe(true);
  });
  it('closes the calendar on a pointer outside it, but keeps it open for calendar interaction', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: null } });
    const component = createComponent(vi.fn());
    const datepicker = {};
    (component as any).host.nativeElement.querySelector = () => datepicker;
    const closeDropdown = vi.fn();
    (component as any).editDatepicker = { dropdownOpen: true, closeDropdown };
    component.editOpen.set(true);
    component.onEditPointerDown({ composedPath: () => [datepicker] } as unknown as PointerEvent);
    expect(closeDropdown).not.toHaveBeenCalled();
    component.onEditPointerDown({ composedPath: () => [{}] } as unknown as PointerEvent);
    expect(closeDropdown).toHaveBeenCalledOnce();
    expect(component.editOpen()).toBe(true);
  });
});
