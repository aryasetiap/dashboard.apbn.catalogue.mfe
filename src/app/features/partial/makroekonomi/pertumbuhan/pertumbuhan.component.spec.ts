import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { growthPreview } from './pertumbuhan-preview';
import { normalizeQuarters, parseGrowthResponse, quarterLabel } from './pertumbuhan.model';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any;
    update = vi.fn();
    destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, BarController: {}, BarElement: {}, CategoryScale: {}, LinearScale: {}, LineController: {}, LineElement: {}, PointElement: {}, Tooltip: {} };
});

import { PertumbuhanComponent, PERTUMBUHAN_PREVIEW_DATA } from './pertumbuhan.component';

function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: PERTUMBUHAN_PREVIEW_DATA, useValue: growthPreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new PertumbuhanComponent()), destroy: () => injector.destroy() };
}

describe('Pertumbuhan W02', () => {
  it('recreates the selected chart and keeps the chosen trend period', () => {
    charts.instances.length = 0; const widget = create();
    widget.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    widget.instance.selectQuarters(4); widget.instance.chartView.set('expenditure');
    widget.instance.trendCanvas = undefined;
    widget.instance.expenditureCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances[0].destroy).toHaveBeenCalledOnce();
    widget.instance.chartView.set('trend'); widget.instance.expenditureCanvas = undefined;
    widget.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances[1].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[2].data.labels).toHaveLength(4);
    widget.destroy();
  });
  it('opens filtered details and restores focus after Escape', () => {
    vi.useFakeTimers();
    class FocusTarget { focus = vi.fn(); getClientRects = () => [1]; }
    const trigger = new FocusTarget(); const close = new FocusTarget(); const last = new FocusTarget();
    const doc = { activeElement: trigger };
    vi.stubGlobal('HTMLElement', FocusTarget); vi.stubGlobal('document', doc);
    const widget = create();
    widget.instance.detailDialog = new ElementRef({ querySelector: () => close, querySelectorAll: () => [close, last] } as unknown as HTMLElement);
    widget.instance.selectQuarters(4); widget.instance.openDetails(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(true); expect(widget.instance.filtered()).toHaveLength(4); expect(close.focus).toHaveBeenCalledOnce();
    doc.activeElement = close; const preventDefault = vi.fn();
    widget.instance.onTab({ shiftKey: true, preventDefault } as unknown as Event);
    expect(preventDefault).toHaveBeenCalledOnce(); expect(last.focus).toHaveBeenCalledOnce();
    widget.instance.onEscape(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(false); expect(trigger.focus).toHaveBeenCalledOnce();
    widget.destroy(); vi.unstubAllGlobals(); vi.useRealTimers();
  });
  it('orders quarters, inserts missing periods and preserves negative values', () => {
    const rows = normalizeQuarters([{ period: '2026-Q2', yoy: -0.4 }, { period: '2025-Q4', yoy: 0 }, { period: '2026-Q5', yoy: 9 }]);
    expect(rows).toEqual([{ period: '2025-Q4', yoy: 0 }, { period: '2026-Q1', yoy: null }, { period: '2026-Q2', yoy: -0.4 }]);
    expect(quarterLabel(rows[2].period)).toBe('Triwulan 2 2026');
  });

  it('loads data through the API when no preview provider is present', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: { ...growthPreview, example: false } }) });
    vi.stubGlobal('fetch', fetchMock);
    const normal = create(false); const preview = create();
    expect(normal.instance.state()).toBe('loading');
    await vi.waitFor(() => expect(normal.instance.state()).toBe('ready'));
    expect(normal.instance.data()?.example).toBe(false);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0][0]).toBe('https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue/makroekonomi/pertumbuhan');
    expect(preview.instance.state()).toBe('ready');
    expect(preview.instance.data()?.example).toBe(true);
    normal.destroy(); preview.destroy();
    vi.unstubAllGlobals();
  });

  it('keeps the shell session on authentication failure and supports retry', async () => {
    const token = 'test-shell-token';
    (window as any).__shellAuthContext = { accessToken: token };
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: false, status: 401 })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ success: true, data: growthPreview }) });
    vi.stubGlobal('fetch', fetchMock);
    const widget = create(false);
    await vi.waitFor(() => expect(widget.instance.state()).toBe('error'));
    expect((window as any).__shellAuthContext.accessToken).toBe(token);
    await widget.instance.load();
    expect(widget.instance.state()).toBe('ready');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe(`Bearer ${token}`);
    widget.destroy(); delete (window as any).__shellAuthContext; vi.unstubAllGlobals();
  });

  it('rejects malformed data and preserves zero, negative and missing values', () => {
    expect(parseGrowthResponse({ source: 'BPS', observations: [], expenditure: { period: '2026-Q3' } })).toBeNull();
    const data = parseGrowthResponse({ source: 'BPS', observations: [{ period: '2026-Q1', yoy: 0 }, { period: '2026-Q2', yoy: -5.32 }, { period: '2026-Q3', yoy: null }], expenditure: null });
    expect(data?.observations.map(row => row.yoy)).toEqual([0, -5.32, null]);
  });

  it('shows partial data when observations or components are missing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: { source: 'BPS', observations: [{ period: '2026-Q1', yoy: 0 }, { period: '2026-Q2', yoy: null }], expenditure: null } }) }));
    const widget = create(false);
    await vi.waitFor(() => expect(widget.instance.state()).toBe('partial'));
    expect(widget.instance.latest()?.period).toBe('2026-Q1');
    widget.destroy(); vi.unstubAllGlobals();
  });

  it('filters trend without changing component data and cleans up each chart instance', () => {
    charts.instances.length = 0;
    const first = create(); const second = create();
    first.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.expenditureCanvas = new ElementRef({} as HTMLCanvasElement);
    second.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances).toHaveLength(3);
    expect(charts.instances[1].data.labels).toContain('Investasi');
    first.instance.selectQuarters(4);
    expect(charts.instances[0].data.labels).toHaveLength(4);
    expect(charts.instances[1].data.labels).toHaveLength(5);
    expect(charts.instances[2].data.labels).toHaveLength(8);
    expect(charts.instances[0].update).toHaveBeenCalledOnce();
    first.destroy();
    expect(charts.instances[0].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[1].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[2].destroy).not.toHaveBeenCalled();
    second.destroy();
  });

  it('keeps missing or invalid component values as missing', () => {
    const widget = create();
    widget.instance.data.set({ ...growthPreview, expenditure: { period: '2026-Q3', components: [
      { label: 'Data hilang', yoy: null }, { label: 'Data tidak valid', yoy: Number.NaN }, { label: 'Kontraksi', yoy: -1.2 },
    ] } });
    expect(widget.instance.expenditureData()?.components.map(row => row.yoy)).toEqual([null, null, -1.2]);
    widget.destroy();
  });
});
