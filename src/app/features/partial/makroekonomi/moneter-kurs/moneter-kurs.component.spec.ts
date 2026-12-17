import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { displayDate, displayNumber, normalizeObservations, parseMonetaryResponse } from './moneter-kurs.model';
import { monetaryPreview } from './moneter-kurs-preview';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any; update = vi.fn(); destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, CategoryScale: {}, LinearScale: {}, LineController: {}, LineElement: {}, PointElement: {}, Tooltip: {} };
});
import { MoneterKursComponent, MONETARY_PREVIEW_DATA } from './moneter-kurs.component';

function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: MONETARY_PREVIEW_DATA, useValue: monetaryPreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new MoneterKursComponent()), destroy: () => injector.destroy() };
}
describe('Moneter dan nilai tukar W04', () => {
  it('sorts valid dates without inventing observations and preserves missing and negative values', () => {
    expect(normalizeObservations([{ date: '2026-02-03', value: -1 }, { date: '2026-01-30', value: NaN }, { date: '2026-02-30', value: 3 }])).toEqual([{ date: '2026-01-30', value: null }, { date: '2026-02-03', value: -1 }]);
    expect(displayNumber(null)).toBe('—'); expect(displayNumber(15920)).toBe('15.920');
    expect(displayDate('2026-02-30')).toBe('—');
  });
  it('uses preview only when injected', () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('offline'));
    vi.stubGlobal('fetch', fetchMock);
    const normal = create(false); const preview = create();
    expect(normal.instance.state()).toBe('loading'); expect(normal.instance.data()).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith('https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue/makroekonomi/moneter-kurs', expect.any(Object));
    expect(preview.instance.data()?.example).toBe(true); normal.destroy(); preview.destroy(); vi.unstubAllGlobals();
  });
  it('renders actual metrics when an unavailable nullable value is omitted', async () => {
    const response = { source: 'Bank Indonesia', example: false,
      metrics: [{ label: 'BI-Rate', value: 6, unit: '%', date: '2026-11-18' }, { label: 'JISDOR', value: 18392, unit: 'Rp/USD', date: '2026-12-01' }, { label: 'Cadangan devisa', unit: 'miliar USD', date: '' }],
      exchange: [{ date: '2026-12-01', value: 18392 }], rate: [{ date: '2026-11-18', value: 6 }], details: [] };
    expect(parseMonetaryResponse(response)?.metrics[1].value).toBe(18392);
    expect(parseMonetaryResponse(response)?.metrics[2].value).toBeNull();
    expect(parseMonetaryResponse({ ...response, exchange: [{ date: 'bad-date', value: 1 }] })).toBeNull();
    expect(parseMonetaryResponse({ ...response, metrics: [{ ...response.metrics[0], value: Number.NaN }] })).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: response }) }));
    const widget = create(false);
    await vi.waitFor(() => expect(widget.instance.state()).toBe('partial'));
    expect(widget.instance.data()?.metrics[2].value).toBeNull();
    widget.destroy(); vi.unstubAllGlobals();
  });
  it('filters observations and series independently and destroys each chart', () => {
    charts.instances.length = 0; const first = create(); const second = create();
    first.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    second.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.selectCount(6); expect(charts.instances[0].data.labels).toHaveLength(6);
    first.instance.selectSeries('rate'); expect(charts.instances[0].data.datasets[0].stepped).toBe('after');
    expect(charts.instances[0].data.datasets[0].label).toBe('BI-Rate (%)');
    expect(charts.instances[1].data.labels).toHaveLength(12);
    first.destroy(); expect(charts.instances[0].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[1].destroy).not.toHaveBeenCalled(); second.destroy();
  });
  it('keeps detail series and period and restores focus after close', () => {
    vi.useFakeTimers();
    class FocusTarget { focus = vi.fn(); getClientRects = () => [1]; }
    const trigger = new FocusTarget(); const close = new FocusTarget(); const last = new FocusTarget();
    const doc = { activeElement: trigger };
    vi.stubGlobal('HTMLElement', FocusTarget); vi.stubGlobal('document', doc);
    const widget = create();
    widget.instance.detailDialog = new ElementRef({ querySelector: () => close, querySelectorAll: () => [close, last] } as unknown as HTMLElement);
    widget.instance.selectSeries('rate'); widget.instance.selectCount(6); widget.instance.openDetails(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(true); expect(widget.instance.series()).toBe('rate'); expect(widget.instance.rows().length).toBeGreaterThan(0); expect(close.focus).toHaveBeenCalledOnce();
    doc.activeElement = last; const preventDefault = vi.fn();
    widget.instance.onTab({ shiftKey: false, preventDefault } as unknown as Event);
    expect(preventDefault).toHaveBeenCalledOnce(); expect(close.focus).toHaveBeenCalledTimes(2);
    widget.instance.onEscape(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(false); expect(trigger.focus).toHaveBeenCalledOnce();
    widget.destroy(); vi.unstubAllGlobals(); vi.useRealTimers();
  });
});
