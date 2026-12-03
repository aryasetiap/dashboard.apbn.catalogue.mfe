import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { normalizeTrade, tradeBalance, formatTrade, parseTradeResponse } from './perdagangan.model';
import { tradePreview } from './perdagangan-preview';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any; update = vi.fn(); destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, BarController: {}, BarElement: {}, CategoryScale: {}, LinearScale: {}, LineController: {}, LineElement: {}, PointElement: {}, Tooltip: {} };
});
import { PerdaganganComponent, TRADE_PREVIEW_DATA } from './perdagangan.component';
function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: TRADE_PREVIEW_DATA, useValue: tradePreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new PerdaganganComponent()), destroy: () => injector.destroy() };
}
describe('Perdagangan Indonesia W05', () => {
  it('recreates each chart with the selected period when switching views', () => {
    charts.instances.length = 0; const widget = create();
    widget.instance.barsCanvas = new ElementRef({} as HTMLCanvasElement);
    widget.instance.selectMonths(6); widget.instance.chartView.set('balance');
    widget.instance.barsCanvas = undefined; widget.instance.lineCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances[0].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[1].data.labels).toHaveLength(6);
    widget.instance.chartView.set('trade'); widget.instance.lineCanvas = undefined;
    widget.instance.barsCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances[1].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[2].data.labels).toHaveLength(6);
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
    widget.instance.selectMonths(6); widget.instance.openDetails(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(true); expect(widget.instance.filtered()).toHaveLength(6); expect(close.focus).toHaveBeenCalledOnce();
    doc.activeElement = close; const preventDefault = vi.fn();
    widget.instance.onTab({ shiftKey: true, preventDefault } as unknown as Event);
    expect(preventDefault).toHaveBeenCalledOnce(); expect(last.focus).toHaveBeenCalledOnce();
    widget.instance.onEscape(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(false); expect(trigger.focus).toHaveBeenCalledOnce();
    widget.destroy(); vi.unstubAllGlobals(); vi.useRealTimers();
  });
  it('orders periods, preserves gaps and computes signed balance only with both values', () => {
    const rows = normalizeTrade([{ period: '2026-02', exports: 1, imports: 2 }, { period: '2025-12', exports: NaN, imports: 0 }, { period: '2026-13', exports: 4, imports: 1 }]);
    expect(rows).toEqual([{ period: '2025-12', exports: null, imports: 0 }, { period: '2026-01', exports: null, imports: null }, { period: '2026-02', exports: 1, imports: 2 }]);
    expect(rows.map(tradeBalance)).toEqual([null, null, -1]);
    expect(tradeBalance({ period: '2026-03', exports: 3.3, imports: 2.2 })).toBe(1.1);
    expect(formatTrade(null)).toBe('—'); expect(formatTrade(-1)).toBe('-1,00');
  });
  it('fetches the API without a preview provider', () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const normal = create(false); const preview = create();
    expect(normal.instance.state()).toBe('loading'); expect(normal.instance.data()).toBeNull();
    expect(preview.instance.data()?.example).toBe(true); normal.destroy(); preview.destroy(); vi.unstubAllGlobals();
  });
  it('uses official balance, preserves missing values and loads partial results', async () => {
    const payload = { source: 'BPS', observations: [{ period: '2026-05', exports: 23.2035, imports: 24.8137, balance: -1.6102 }], details: [{ label: 'Cadangan devisa', unit: 'miliar USD', period: '', source: 'BI' }] };
    expect(tradeBalance(parseTradeResponse(payload)?.observations[0])).toBe(-1.6102);
    expect(parseTradeResponse({ ...payload, observations: [{ period: '2026-13' }] })).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: payload }) }));
    const widget = create(false); await vi.waitFor(() => expect(widget.instance.state()).toBe('partial'));
    expect(widget.instance.data()?.details[0].value).toBeNull(); widget.destroy(); vi.unstubAllGlobals();
  });
  it('filters both charts and destroys them without affecting other instances', () => {
    charts.instances.length = 0; const first = create(); const second = create();
    first.instance.barsCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.lineCanvas = new ElementRef({} as HTMLCanvasElement);
    second.instance.barsCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.selectMonths(6);
    expect(charts.instances[0].data.labels).toHaveLength(6);
    expect(charts.instances[1].data.datasets[0].data).toEqual([0.4, 1.1, 1.1, 0.5, 0.9, 0.9]);
    expect(charts.instances[2].data.labels).toHaveLength(12);
    first.destroy(); expect(charts.instances[0].destroy).toHaveBeenCalledOnce(); expect(charts.instances[1].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[2].destroy).not.toHaveBeenCalled(); second.destroy();
  });
});
