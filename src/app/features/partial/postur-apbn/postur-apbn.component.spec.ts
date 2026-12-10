import '@angular/compiler';
import { HttpBackend, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { DestroyRef, ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { of, throwError } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import fixture from './postur-apbn.fixture.json';
import agDipaFixture from './postur-apbn-ag-dipa.fixture.json';
import { PosturApbnComponent } from './postur-apbn.component';
import { formatPostur, parsePostur } from './postur-apbn.model';

function createComponent(handle: ReturnType<typeof vi.fn>, access: unknown = { success: true, data: { access: 'atasan' } }): PosturApbnComponent {
  const injector = Injector.create({ providers: [
    { provide: HttpBackend, useValue: { handle: (request: { url: string }) => request.url.endsWith('/akses-admin') ? throwError(() => new HttpErrorResponse({ status: 403 })) : request.url.endsWith('/akses-atasan') ? ((access as any)?.data?.access === 'pegawai' ? throwError(() => new HttpErrorResponse({ status: 403 })) : (access as any)?.data?.access === 'unknown' ? throwError(() => new HttpErrorResponse({ status: 401 })) : of(new HttpResponse({ body: access }))) : request.url.endsWith('/postur-apbn') ? of(new HttpResponse({ body: access })) : handle(request) } },
    { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
    { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
  ] });
  return runInInjectionContext(injector, () => new PosturApbnComponent());
}
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('Postur APBN i-account', () => {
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
  it('uses only the shell token for the given endpoint, and handles retry and failures', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 30, 10, 0));
    const context = { accessToken: null as string | null, permissions: [], roles: [], isSuperAdmin: false };
    vi.stubGlobal('window', { __shellAuthContext: context });
    const handle = vi.fn().mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 401 })))
      .mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 0 })))
      .mockReturnValueOnce(of(new HttpResponse({ body: {} })))
      .mockReturnValueOnce(of(new HttpResponse({ body: fixture })));
    const component = createComponent(handle);
    expect(component.state()).toBe('no-token');
    expect(handle).not.toHaveBeenCalled();
    context.accessToken = 'example';
    component.onPermissionsLoaded();
    expect(component.state()).toBe('unauthorized');
    expect(context.accessToken).toBe('example');
    expect(handle.mock.calls[0][0].urlWithParams).toBe('https://demo-coreapbn.kemenkeu.go.id/api/ag-dipa/api/dashboard-i-account/i-account?thang=2026&tglpost=2026-11-30');
    expect(handle.mock.calls[0][0].headers.get('Authorization')).toBe('Bearer example');
    expect(handle.mock.calls[0][0].method).toBe('GET');
    expect(handle.mock.calls[0][0].withCredentials).toBe(false);
    component.load(); expect(component.state()).toBe('error');
    component.load(); expect(component.state()).toBe('error');
    component.load(); expect(component.state()).toBe('ready');
    expect(component.width(312.6)).toBe(100);
    expect(component.width(-2)).toBe(0);
    const pdb = component.row('D_pct_thd_pdb')!;
    expect(component.percentage(pdb)).toBe('—');
    expect(component.percentage({ ...pdb, apbn: 0, percent: 0 })).toBe('—');
    expect(component.value(component.row('A_pendapatan_negara')?.realisasi)).toBe('2.814,1');
  });
  it('updates the date after a month changes and handles forbidden without altering the shell token', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 30, 23, 59));
    const context = { accessToken: 'example' };
    vi.stubGlobal('window', { __shellAuthContext: context });
    const handle = vi.fn().mockReturnValue(throwError(() => new HttpErrorResponse({ status: 403 })));
    const component = createComponent(handle);
    expect(component.state()).toBe('unauthorized');
    vi.setSystemTime(new Date(2026, 11, 1, 0, 1));
    component.load();
    expect(handle.mock.calls[1][0].urlWithParams).toContain('thang=2026&tglpost=2026-12-01');
    expect(context.accessToken).toBe('example');
  });
  it('uses the local access date on each request across month and year boundaries', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59));
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    const handle = vi.fn().mockReturnValue(of(new HttpResponse({ body: fixture })));
    const component = createComponent(handle);
    expect(handle.mock.calls[0][0].urlWithParams).toContain('thang=2026&tglpost=2026-12-31');
    vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
    const nextYear = { ...fixture, thang: '2027', as_of: '2027-01-01', data: { 2027: fixture.data['2026'] }, source: { 2027: fixture.source['2026'] } };
    handle.mockReturnValue(of(new HttpResponse({ body: nextYear })));
    component.load();
    expect(handle.mock.calls[1][0].urlWithParams).toContain('thang=2027&tglpost=2027-01-01');
    expect(component.data()?.tahunAnggaran).toBe('2027');
    expect(component.data()?.asOfDate).toBe('1 Januari 2027');
    expect(() => parsePostur(fixture, '2027')).toThrow();
  });
  it('uses the employee snapshot and never requests details', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    const handle = vi.fn();
    const component = createComponent(handle, { success: true, data: { access: 'pegawai', snapshot: {
      tanggal: '2026-12-09', tahunAnggaran: 2026, pendapatanApbn: 3153.6, pendapatanRealisasi: 2955.2,
      pendapatanPersen: 93.7, pendapatanCatatan: '<b>catatan</b>', belanjaApbn: 3842.7,
      belanjaRealisasi: 3488.1, belanjaPersen: 90.8, keseimbanganPrimer: 17.8, surplusDefisit: -532.9, persenPdb: -2.07,
    } } });
    expect(component.state()).toBe('ready');
    expect(component.data()?.asOfDate).toBe('9 Desember 2026');
    expect(component.row('A_pendapatan_negara')?.catatan).toBe('<b>catatan</b>');
    expect(component.value(component.row('D_surplus_defisit')?.realisasi)).toBe('(532,9)');
    expect(component.canViewDetails()).toBe(false);
    component.open(); expect(component.isOpen()).toBe(false);
    expect(handle).not.toHaveBeenCalled();
  });
  it('handles missing snapshot and unexpected access without calling AG-DIPA', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    const handle = vi.fn();
    expect(createComponent(handle, { success: true, data: { access: 'pegawai', snapshot: null } }).state()).toBe('empty');
    expect(createComponent(handle, { success: true, data: { access: 'unknown' } }).state()).toBe('unauthorized');
    expect(handle).not.toHaveBeenCalled();
  });
  it('only falls back to summary on a forbidden leader policy', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    const calls: string[] = [];
    const injector = Injector.create({ providers: [
      { provide: HttpBackend, useValue: { handle: (request: { url: string }) => { if (request.url.endsWith('/akses-admin')) return throwError(() => new HttpErrorResponse({ status: 403 })); calls.push(request.url); return throwError(() => new HttpErrorResponse({ status: 503 })); } } },
      { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
    ] });
    const component = runInInjectionContext(injector, () => new PosturApbnComponent());
    expect(component.state()).toBe('error');
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('/akses-atasan');
  });
  it('loads editable summary for an admin and handles a concurrent update', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    vi.stubGlobal('document', { activeElement: null });
    vi.stubGlobal('HTMLElement', class {});
    const requests: { method: string; url: string; body: any }[] = [];
    const injector = Injector.create({ providers: [
      { provide: HttpBackend, useValue: { handle: (request: { method: string; url: string; body: any }) => {
        requests.push(request);
        if (request.url.endsWith('/akses-admin')) return of(new HttpResponse({ body: { success: true } }));
        if (request.url.endsWith('/akses-atasan')) return throwError(() => new HttpErrorResponse({ status: 403 }));
        if (request.method === 'PUT') return throwError(() => new HttpErrorResponse({ status: 409 }));
        return of(new HttpResponse({ body: { success: true, data: { snapshot: { versi: 3, tanggal: '2026-12-09', tahunAnggaran: 2026, pendapatanApbn: 100, pendapatanRealisasi: 80 } } } }));
      } } },
      { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
    ] });
    const component = runInInjectionContext(injector, () => new PosturApbnComponent());
    expect(component.canEdit()).toBe(true);
    component.openEdit();
    expect(component.editVersion).toBe(3);
    component.editValues['pendapatanRealisasi'] = '85.5';
    component.saveEdit();
    const put = requests.find(request => request.method === 'PUT')!;
    expect(put.body.versi).toBe(3);
    expect(put.body.pendapatanRealisasi).toBe(85.5);
    expect(component.editError()).toContain('Muat ulang');
  });
  it('uses saved insight text for a leader while keeping AG-DIPA figures', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    const handle = vi.fn().mockImplementation((request: { url: string }) => {
      if (request.url.endsWith('/akses-admin')) return throwError(() => new HttpErrorResponse({ status: 403 }));
      if (request.url.endsWith('/akses-atasan')) return of(new HttpResponse({ body: { success: true } }));
      if (request.url.endsWith('/postur-apbn')) return of(new HttpResponse({ body: { success: true, data: { snapshot: { tanggal: '2026-12-09', tahunAnggaran: 2026, pendapatanRealisasi: 123, pendapatanCatatan: 'Insight admin' } } } }));
      return of(new HttpResponse({ body: agDipaFixture }));
    });
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 10));
    const injector = Injector.create({ providers: [
      { provide: HttpBackend, useValue: { handle } },
      { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
    ] });
    const component = runInInjectionContext(injector, () => new PosturApbnComponent());
    expect(component.row('A_pendapatan_negara')?.catatan).toBe('Insight admin');
    expect(component.row('A_pendapatan_negara')?.realisasi).toBe(parsePostur(agDipaFixture)?.rows[0].realisasi);
    expect(component.detailData()?.rows[0].catatan).toBeUndefined();
  });
  it('prioritizes admin summary and keeps it visible when AG-DIPA details fail', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    vi.stubGlobal('document', { activeElement: null });
    vi.stubGlobal('HTMLElement', class {});
    const calls: string[] = [];
    const injector = Injector.create({ providers: [
      { provide: HttpBackend, useValue: { handle: (request: { url: string }) => {
        calls.push(request.url);
        if (request.url.endsWith('/akses-admin')) return of(new HttpResponse({ body: { success: true } }));
        if (request.url.endsWith('/postur-apbn')) return of(new HttpResponse({ body: { success: true, data: { snapshot: { versi: 1, tanggal: '2026-12-09', tahunAnggaran: 2026, pendapatanRealisasi: 42, pendapatanCatatan: 'Catatan umum' } } } }));
        return throwError(() => new HttpErrorResponse({ status: 503 }));
      } } },
      { provide: DestroyRef, useValue: { onDestroy: () => () => {} } },
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null }) },
    ] });
    const component = runInInjectionContext(injector, () => new PosturApbnComponent());
    expect(component.canEdit()).toBe(true);
    expect(component.isSummary()).toBe(true);
    expect(component.row('A_pendapatan_negara')?.catatan).toBe('Catatan umum');
    expect(calls.some(url => url.endsWith('/akses-atasan'))).toBe(false);
    component.open();
    expect(component.detailState()).toBe('error');
    expect(component.state()).toBe('ready');
    expect(component.row('A_pendapatan_negara')?.realisasi).toBe(42);
    component.loadDetails();
    expect(calls.filter(url => url.includes('/dashboard-i-account/')).length).toBe(2);
  });
  it('rejects notes longer than the edit limit without saving', () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: null } });
    const handle = vi.fn();
    const component = createComponent(handle);
    component.editVersion = 1;
    component.editValues = { tanggal: '2026-12-09', tahunAnggaran: '2026', pendapatanCatatan: 'a'.repeat(component.noteMaxLength + 1) };
    component.saveEdit();
    expect(component.editError()).toContain('maksimal 120 karakter');
    expect(handle).not.toHaveBeenCalled();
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
  it('closes the detail with Escape and returns focus', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 30, 10, 0));
    const focus = vi.fn();
    class FocusTarget { focus = focus; }
    vi.stubGlobal('HTMLElement', FocusTarget);
    vi.stubGlobal('document', { activeElement: new FocusTarget() });
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: 'example' } });
    const component = createComponent(vi.fn().mockReturnValue(of(new HttpResponse({ body: fixture }))));
    component.open(); expect(component.isOpen()).toBe(true);
    component.onEscape(); vi.runAllTimers();
    expect(component.isOpen()).toBe(false);
    expect(focus).toHaveBeenCalledOnce();
  });
});
