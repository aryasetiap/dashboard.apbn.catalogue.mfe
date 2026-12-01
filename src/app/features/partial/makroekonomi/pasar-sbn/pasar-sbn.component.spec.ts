import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { alignedSpread } from './pasar-sbn.model';
import { marketPreview } from './pasar-sbn-preview';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any; update = vi.fn(); destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, CategoryScale: {}, LinearScale: {}, LineController: {}, LineElement: {}, PointElement: {}, Tooltip: {} };
});
import { PasarSbnComponent, MARKET_PREVIEW_DATA } from './pasar-sbn.component';
function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: MARKET_PREVIEW_DATA, useValue: marketPreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new PasarSbnComponent()), destroy: () => injector.destroy() };
}
describe('Pasar keuangan W07', () => {
  it('opens selected details and restores focus on Escape', () => {
    vi.useFakeTimers();
    class FocusTarget { focus = vi.fn(); getClientRects = () => [1]; }
    const trigger = new FocusTarget(); const close = new FocusTarget(); const last = new FocusTarget();
    const doc = { activeElement: trigger };
    vi.stubGlobal('HTMLElement', FocusTarget); vi.stubGlobal('document', doc);
    const widget = create();
    widget.instance.detailDialog = new ElementRef({ querySelector: () => close, querySelectorAll: () => [close, last] } as unknown as HTMLElement);
    widget.instance.openDetails(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(true); expect(close.focus).toHaveBeenCalledOnce();
    doc.activeElement = close; const preventDefault = vi.fn();
    widget.instance.onTab({ shiftKey: true, preventDefault } as unknown as Event);
    expect(preventDefault).toHaveBeenCalledOnce(); expect(last.focus).toHaveBeenCalledOnce();
    widget.instance.onEscape(); vi.runAllTimers();
    expect(widget.instance.detailOpen()).toBe(false); expect(trigger.focus).toHaveBeenCalledOnce();
    widget.destroy(); vi.unstubAllGlobals(); vi.useRealTimers();
  });
  it('calculates spread in basis points only for matching valid dates', () => {
    const sbn = [{ date: '2026-01-02', value: 6.5 }, { date: '2026-01-03', value: 6.6 }];
    expect(alignedSpread(sbn, [{ date: '2026-01-02', value: 4.1 }])).toEqual({ date: '2026-01-02', value: 240 });
    expect(alignedSpread(sbn, [{ date: '2026-01-04', value: 4.1 }])).toBeNull();
    expect(alignedSpread(sbn, [{ date: '2026-01-03', value: NaN }])).toBeNull();
    expect(alignedSpread([{ date: '2026-01-02', value: 3 }], [{ date: '2026-01-02', value: 4 }])?.value).toBe(-100);
  });
  it('defaults to unavailable without the preview fixture', () => {
    const normal = create(false); const preview = create();
    expect(normal.instance.state()).toBe('unavailable'); expect(normal.instance.data()).toBeNull();
    expect(preview.instance.data()?.example).toBe(true); normal.destroy(); preview.destroy();
  });
  it('switches series and periods and cleans up instances independently', () => {
    charts.instances.length = 0; const first = create(); const second = create();
    first.instance.data.set({ ...marketPreview, series: marketPreview.series.map(series => series.id === 'sbn' ? { ...series, observations: [{ date: '2026-02-02', value: 7 }, ...series.observations] } : series) });
    first.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement); second.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances[0].data.labels).toHaveLength(13);
    first.instance.selectCount(6); expect(charts.instances[0].data.labels).toHaveLength(12);
    first.instance.selectSeries('foreign'); expect(charts.instances[0].data.labels).toHaveLength(3);
    expect(charts.instances[0].data.datasets[0].label).toContain('triliun Rp');
    expect(charts.instances[1].data.labels).toHaveLength(12);
    first.destroy(); expect(charts.instances[0].destroy).toHaveBeenCalledOnce(); expect(charts.instances[1].destroy).not.toHaveBeenCalled(); second.destroy();
  });
});
