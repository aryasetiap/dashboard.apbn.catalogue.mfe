import '@angular/compiler';
import { DestroyRef, ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mapSummaryData, summaryIndicators, summaryValue } from './ringkasan.model';
import { GrowthData } from '../pertumbuhan/pertumbuhan.model';
import { InflationData } from '../inflasi/inflasi.model';
import { MonetaryData } from '../moneter-kurs/moneter-kurs.model';
import { CommodityData } from '../komoditas/komoditas.model';

vi.mock('../../../../../environments/environment', () => ({ environment: { production: false, makroekonomiApiUrl: 'http://localhost:5001/api/dashboard-apbn-catalogue' } }));
vi.mock('../../../../core/auth/shell-auth-context', () => ({ getShellAuthContext: () => ({ accessToken: null }) }));
import { RingkasanComponent } from './ringkasan.component';

afterEach(() => vi.unstubAllGlobals());

const growth: GrowthData = { source: 'Badan Pusat Statistik', example: false, observations: [
  { period: '2025-Q4', yoy: 4.9 }, { period: '2026-Q1', yoy: 5.1 },
], expenditure: null };
const inflation: InflationData = { source: 'Badan Pusat Statistik', example: false, observations: [
  { period: '2026-09', yoy: 2.7, mom: 0.1 }, { period: '2026-10', yoy: 2.9, mom: 0.2 },
] };
const monetary: MonetaryData = { source: 'Bank Indonesia', example: false, metrics: [], details: [],
  rate: [{ date: '2026-10-20', value: 5.75 }, { date: '2026-11-18', value: 6 }],
  exchange: [{ date: '2026-11-17', value: 16000 }, { date: '2026-11-18', value: 15990 }],
};
const commodities: CommodityData = { source: 'FRED, EIA', example: false, series: [{ id: 'brent', label: 'Brent', benchmark: 'Brent Eropa, rata-rata bulanan', unit: 'USD/barel', frequency: 'bulanan', source: 'FRED / EIA', observations: [
  { period: '2026-09', value: 68 }, { period: '2026-10', value: 70 },
] }] };

describe('Ringkasan makroekonomi W01', () => {
  it('maps the five API indicators with their own dates, sources, units, and comparisons', () => {
    const rows = summaryIndicators(mapSummaryData(growth, inflation, monetary, commodities));
    expect(rows.map(row => row.value)).toEqual([5.1, 2.9, 6, 15990, null, 70]);
    expect(rows.map(row => row.source)).toEqual(['Badan Pusat Statistik', 'Badan Pusat Statistik', 'Bank Indonesia', 'Bank Indonesia', 'Belum tersedia', 'FRED / EIA']);
    expect(rows[0].period).toBe('Triwulan 1 2026');
    expect(rows[1].period).toContain('Okt 2026');
    expect(rows[2].period).toContain('Nov 2026');
    expect(rows[3].unit).toBe('Rp/USD');
    expect(rows[4].value).toBeNull();
    expect(rows[5].benchmark).toBe('Brent Eropa, rata-rata bulanan');
    expect(rows[0].change).toContain('0,20 pp');
    expect(rows[2].change).toContain('0,25 pp');
    expect(rows[3].change).toContain('-10,00 Rp/USD');
    expect(rows[5].change).toContain('2,00 USD/barel');
  });

  it('accepts zero, skips missing values, and omits changes across period gaps', () => {
    const result = mapSummaryData({ ...growth, observations: [
      { period: '2025-Q4', yoy: 0 }, { period: '2026-Q2', yoy: 1 },
    ] }, { ...inflation, observations: [
      { period: '2026-08', yoy: 0, mom: 0 }, { period: '2026-09', yoy: null, mom: 0 }, { period: '2026-10', yoy: 1, mom: 0 },
    ] }, monetary, { ...commodities, series: [{ ...commodities.series[0], observations: [
      { period: '2026-08', value: 50 }, { period: '2026-10', value: 70 },
    ] }] });
    const rows = summaryIndicators(result);
    expect(rows[0].value).toBe(1); expect(rows[0].change).toBeUndefined();
    expect(rows[1].value).toBe(1); expect(rows[1].change).toBeUndefined();
    expect(rows[5].change).toBeUndefined();
    const zero = summaryIndicators(mapSummaryData(null, { ...inflation, observations: [
      { period: '2026-09', yoy: 0, mom: 0 }, { period: '2026-10', yoy: 0, mom: 0 },
    ] }, null, null));
    expect(zero[1].value).toBe(0); expect(zero[1].change).toContain('0,00 pp');
  });

  it('keeps every card when endpoint data is missing and handles invalid values', () => {
    const rows = summaryIndicators(mapSummaryData(null, null, null, null));
    expect(rows).toHaveLength(6);
    expect(rows.every(row => row.value === null)).toBe(true);
    expect(summaryValue(null)).toBe('—'); expect(summaryValue(15920)).toBe('15.920');
  });

  it('loads APIs independently and shows a partial state when one succeeds', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/pertumbuhan')) return new Response(JSON.stringify({ success: true, data: growth }));
      return new Response('{}', { status: 503 });
    }));
    const host = { querySelector: () => null, querySelectorAll: () => [] };
    const injector = Injector.create({ providers: [
      { provide: ElementRef, useValue: new ElementRef(host) },
      { provide: DestroyRef, useValue: { onDestroy: () => undefined } },
    ] });
    const widget = runInInjectionContext(injector, () => new RingkasanComponent());
    await widget.load();
    expect(widget.state()).toBe('partial');
    expect(widget.indicators()[0].value).toBe(5.1);
    expect(widget.indicators()[1].value).toBeNull();
    injector.destroy();
  });

  it('shows an error and retries when every source is unavailable', async () => {
    let available = false;
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      if (available && String(input).endsWith('/pertumbuhan')) return new Response(JSON.stringify({ success: true, data: growth }));
      return new Response('{}', { status: 503 });
    }));
    const injector = Injector.create({ providers: [
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null, querySelectorAll: () => [] }) },
      { provide: DestroyRef, useValue: { onDestroy: () => undefined } },
    ] });
    const widget = runInInjectionContext(injector, () => new RingkasanComponent());
    await widget.load(); expect(widget.state()).toBe('error');
    available = true;
    await widget.load(); expect(widget.state()).toBe('partial');
    expect(widget.indicators()[0].value).toBe(5.1);
    injector.destroy();
  });

  it('aborts earlier requests when a retry starts', async () => {
    const signals: AbortSignal[] = [];
    vi.stubGlobal('fetch', vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
      signals.push(init!.signal as AbortSignal);
      return new Promise<Response>(() => undefined);
    }));
    const injector = Injector.create({ providers: [
      { provide: ElementRef, useValue: new ElementRef({ querySelector: () => null, querySelectorAll: () => [] }) },
      { provide: DestroyRef, useValue: { onDestroy: () => undefined } },
    ] });
    const widget = runInInjectionContext(injector, () => new RingkasanComponent());
    expect(signals).toHaveLength(4);
    void widget.load();
    expect(signals).toHaveLength(8);
    expect(signals.slice(0, 4).every(signal => signal.aborted)).toBe(true);
    expect(signals.slice(4).every(signal => !signal.aborted)).toBe(true);
    (widget as unknown as { request: AbortController }).request.abort();
    injector.destroy();
  });
});
