import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { filterMonths, yieldSpread } from './moneter-as.model';
import { usMonetaryPreview } from './moneter-as-preview';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any; update = vi.fn(); destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, CategoryScale: {}, LinearScale: {}, LineController: {}, LineElement: {}, PointElement: {}, Tooltip: {} };
});
import { MoneterAsComponent, US_MONETARY_PREVIEW_DATA } from './moneter-as.component';
function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: US_MONETARY_PREVIEW_DATA, useValue: usMonetaryPreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new MoneterAsComponent()), destroy: () => injector.destroy() };
}
describe('Moneter AS W10', () => {
  it('preserves the selected period when changing chart views', () => {
    charts.instances.length = 0; const widget = create();
    widget.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    widget.instance.selectMonths(6); widget.instance.chartView.set('spread'); widget.instance.trendCanvas = undefined;
    widget.instance.spreadCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances[0].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[1].data.labels).toEqual(widget.instance.spread().map(row => widget.instance.displayDate(row.date)));
    widget.instance.selectSeries('cpiaucsl'); expect(widget.instance.chartView()).toBe('trend'); widget.destroy();
  });
  it('opens details and returns focus after Escape', () => {
    vi.useFakeTimers(); class FocusTarget { focus = vi.fn(); getClientRects = () => [1]; }
    const trigger = new FocusTarget(); const close = new FocusTarget(); const last = new FocusTarget(); const doc = { activeElement: trigger };
    vi.stubGlobal('HTMLElement', FocusTarget); vi.stubGlobal('document', doc);
    const widget = create(); widget.instance.detailDialog = new ElementRef({ querySelector: () => close, querySelectorAll: () => [close, last] } as unknown as HTMLElement);
    widget.instance.openDetails(); vi.runAllTimers(); expect(close.focus).toHaveBeenCalledOnce();
    doc.activeElement = close; const preventDefault = vi.fn(); widget.instance.onTab({ shiftKey: true, preventDefault } as unknown as Event);
    expect(preventDefault).toHaveBeenCalledOnce(); expect(last.focus).toHaveBeenCalledOnce();
    widget.instance.onEscape(); vi.runAllTimers(); expect(widget.instance.detailOpen()).toBe(false); expect(trigger.focus).toHaveBeenCalledOnce();
    widget.destroy(); vi.unstubAllGlobals(); vi.useRealTimers();
  });
  it('uses matching dates for spread, preserving missing and negative values', () => {
    const spread = yieldSpread([{ date: '2026-01-01', value: 4 }, { date: '2026-01-02', value: null }, { date: '2026-01-03', value: 3 }], [{ date: '2026-01-01', value: 3 }, { date: '2026-01-03', value: 4 }, { date: '2026-01-04', value: 2 }]);
    expect(spread.map(item => item.value)).toEqual([100, null, -100, null]);
  });
  it('provides a complete year of example monthly data and a dollar index', () => {
    const widget = create(); widget.instance.selectSeries('cpiaucsl');
    widget.instance.selectMonths(12); expect(widget.instance.rows()).toHaveLength(12);
    widget.instance.selectMonths(6); expect(widget.instance.rows()).toHaveLength(6);
    widget.instance.selectSeries('dxy'); expect(widget.instance.rows().length).toBeGreaterThan(0);
    expect(widget.instance.selected()?.unit).toBe('indeks'); widget.destroy();
  });
  it('filters periods across month ends and invalid values remain gaps', () => {
    const rows = filterMonths([{ date: '2026-02-28', value: 1 }, { date: '2026-03-01', value: NaN }, { date: '2026-08-31', value: 2 }], 6);
    expect(rows).toEqual([{ date: '2026-03-01', value: null }, { date: '2026-08-31', value: 2 }]);
  });
  it('keeps normal build unavailable and fixture labels precise', () => {
    const normal = create(false); const preview = create();
    expect(normal.instance.state()).toBe('unavailable'); expect(normal.instance.data()).toBeNull();
    expect(preview.instance.data()?.series.find(row => row.id === 'fedfunds')?.label).toContain('effective rate');
    expect(preview.instance.data()?.series.find(row => row.id === 'cpiaucsl')?.unit).toBe('indeks');
    normal.destroy(); preview.destroy();
  });
  it('updates selected series, periods and independent chart lifecycles', () => {
    charts.instances.length = 0; const first = create(); const second = create();
    first.instance.data.set({ ...usMonetaryPreview, series: usMonetaryPreview.series.map(series => series.id === 'dgs10' ? { ...series, observations: series.observations.map(row => row.date === '2026-11-27' ? { ...row, value: null } : row) } : series) });
    first.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement); first.instance.spreadCanvas = new ElementRef({} as HTMLCanvasElement);
    second.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.selectSeries('cpiaucsl'); first.instance.selectMonths(6);
    expect(charts.instances[0].data.datasets[0].label).toContain('indeks');
    expect(charts.instances[1].data.datasets[0].data).toContain(null);
    expect(charts.instances[1].data.datasets[0].data).toContain(-1);
    expect(charts.instances[2].data.datasets[0].label).toContain('effective rate');
    first.destroy(); expect(charts.instances[0].destroy).toHaveBeenCalledOnce(); expect(charts.instances[1].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[2].destroy).not.toHaveBeenCalled(); second.destroy();
  });
});
