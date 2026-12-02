import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { formatValue, normalizeCommodity, percentageChange, parseCommodityResponse } from './komoditas.model';
import { commodityPreview } from './komoditas-preview';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any; update = vi.fn(); destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, CategoryScale: {}, LinearScale: {}, LineController: {}, LineElement: {}, PointElement: {}, Tooltip: {} };
});
import { KomoditasComponent, COMMODITY_PREVIEW_DATA } from './komoditas.component';
function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: COMMODITY_PREVIEW_DATA, useValue: commodityPreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new KomoditasComponent()), destroy: () => injector.destroy() };
}
describe('Harga komoditas W06', () => {
  it('opens selected details and restores focus on Escape', () => {
    vi.useFakeTimers();
    class FocusTarget { focus = vi.fn(); getClientRects = () => [1]; }
    const trigger = new FocusTarget(); const close = new FocusTarget(); const last = new FocusTarget();
    const doc = { activeElement: trigger };
    vi.stubGlobal('HTMLElement', FocusTarget); vi.stubGlobal('document', doc);
    const widget = create();
    widget.instance.detailDialog = new ElementRef({ querySelector: () => close, querySelectorAll: () => [close, last] } as unknown as HTMLElement);
    widget.instance.selectMonths(6); widget.instance.openDetails(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(true); expect(widget.instance.rows()).toHaveLength(6); expect(close.focus).toHaveBeenCalledOnce();
    doc.activeElement = close; const preventDefault = vi.fn();
    widget.instance.onTab({ shiftKey: true, preventDefault } as unknown as Event);
    expect(preventDefault).toHaveBeenCalledOnce(); expect(last.focus).toHaveBeenCalledOnce();
    widget.instance.onEscape(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(false); expect(trigger.focus).toHaveBeenCalledOnce();
    widget.destroy(); vi.unstubAllGlobals(); vi.useRealTimers();
  });
  it('sorts and preserves missing months and calculates change only from consecutive available values', () => {
    const rows = normalizeCommodity([{ period: '2026-02', value: 80 }, { period: '2025-12', value: 100 }, { period: '2026-13', value: 2 }]);
    expect(rows).toEqual([{ period: '2025-12', value: 100 }, { period: '2026-01', value: null }, { period: '2026-02', value: 80 }]);
    expect(percentageChange(rows)).toBeNull();
    expect(percentageChange([{ period: '2026-01', value: 100 }, { period: '2026-02', value: 80 }])).toBe(-20);
    expect(percentageChange([{ period: '2026-01', value: 0 }, { period: '2026-02', value: 1 }])).toBeNull();
    expect(percentageChange([{ period: '2025-12', value: 100 }, { period: '2026-02', value: 80 }])).toBeNull();
    expect(formatValue(NaN)).toBe('—');
  });
  it('uses complete example data including the gas series', () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const normal = create(false); const preview = create();
    expect(normal.instance.state()).toBe('loading'); expect(normal.instance.data()).toBeNull();
    expect(preview.instance.data()?.example).toBe(true);
    expect(preview.instance.state()).toBe('ready');
    preview.instance.selectCommodity('gas'); expect(preview.instance.rows()).toHaveLength(12);
    expect(preview.instance.selected()?.unit).toBe('USD/MMBtu');
    normal.destroy(); preview.destroy(); vi.unstubAllGlobals();
  });
  it('loads actual series independently and preserves unavailable cards', async () => {
    const payload = { source: 'FRED', series: [{ id: 'coal', label: 'Batu bara', benchmark: 'Australia', unit: 'USD/ton', frequency: 'bulanan', source: 'FRED', observations: [{ period: '2026-01', value: 100 }, { period: '2026-03', value: 80 }] }, { id: 'cpo', label: 'CPO', benchmark: 'Kemendag', unit: 'USD/ton', frequency: 'bulanan', source: 'Kemendag', observations: [] }] };
    expect(percentageChange(normalizeCommodity(parseCommodityResponse(payload)!.series[0].observations))).toBeNull();
    expect(parseCommodityResponse({ ...payload, series: [payload.series[0], payload.series[0]] })).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: payload }) }));
    const widget = create(false); await vi.waitFor(() => expect(widget.instance.state()).toBe('partial'));
    expect(widget.instance.data()?.series[1].observations).toEqual([]); widget.destroy(); vi.unstubAllGlobals();
  });
  it('updates the selected series and period and cleans up charts independently', () => {
    charts.instances.length = 0; const first = create(); const second = create();
    first.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    second.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.selectMonths(6); first.instance.selectCommodity('gold');
    expect(charts.instances[0].data.labels).toHaveLength(6);
    expect(charts.instances[0].data.datasets[0].label).toContain('USD/troy ons');
    expect(charts.instances[1].data.labels).toHaveLength(12);
    first.destroy(); expect(charts.instances[0].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[1].destroy).not.toHaveBeenCalled(); second.destroy();
  });
});
