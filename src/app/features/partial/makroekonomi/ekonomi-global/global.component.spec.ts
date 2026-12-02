import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { globalValue, validObservation } from './global.model';
import { globalPreview } from './global-preview';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any; update = vi.fn(); destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, BarController: {}, BarElement: {}, CategoryScale: {}, LinearScale: {}, Tooltip: {} };
});
import { GlobalComponent, GLOBAL_PREVIEW_DATA } from './global.component';
function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: GLOBAL_PREVIEW_DATA, useValue: globalPreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new GlobalComponent()), destroy: () => injector.destroy() };
}
describe('Ekonomi global W09', () => {
  it('opens filtered details and returns focus after Escape', () => {
    vi.useFakeTimers(); class FocusTarget { focus = vi.fn(); getClientRects = () => [1]; }
    const trigger = new FocusTarget(); const close = new FocusTarget(); const last = new FocusTarget(); const doc = { activeElement: trigger };
    vi.stubGlobal('HTMLElement', FocusTarget); vi.stubGlobal('document', doc);
    const widget = create(); widget.instance.detailDialog = new ElementRef({ querySelector: () => close, querySelectorAll: () => [close, last] } as unknown as HTMLElement);
    widget.instance.selectCountry('Indonesia'); widget.instance.openDetails(); vi.runAllTimers();
    expect(widget.instance.tableRows().every(row => row.country === 'Indonesia')).toBe(true); expect(close.focus).toHaveBeenCalledOnce();
    doc.activeElement = close; const preventDefault = vi.fn(); widget.instance.onTab({ shiftKey: true, preventDefault } as unknown as Event);
    expect(preventDefault).toHaveBeenCalledOnce(); expect(last.focus).toHaveBeenCalledOnce();
    widget.instance.onEscape(); vi.runAllTimers(); expect(widget.instance.detailOpen()).toBe(false); expect(trigger.focus).toHaveBeenCalledOnce();
    widget.destroy(); vi.unstubAllGlobals(); vi.useRealTimers();
  });
  it('rejects mismatched years and units and preserves invalid values as missing', () => {
    const row = globalPreview.observations[0];
    expect(validObservation(row, row.country, row.year + 1, row.metric)).toBeUndefined();
    expect(validObservation({ ...row, unit: 'USD' }, row.country, row.year, row.metric)).toBeUndefined();
    expect(validObservation({ ...row, value: NaN }, row.country, row.year, row.metric)?.value).toBeNull();
    expect(globalValue(null)).toBe('—');
  });
  it('uses simulation only with the preview provider', () => {
    const normal = create(false); const preview = create();
    expect(normal.instance.state()).toBe('unavailable'); expect(normal.instance.data()).toBeNull();
    expect(preview.instance.data()?.example).toBe(true); normal.destroy(); preview.destroy();
  });
  it('filters country, year and metric, preserves status and cleans up charts independently', () => {
    charts.instances.length = 0; const first = create(); const second = create();
    first.instance.chartCanvas = new ElementRef({} as HTMLCanvasElement); second.instance.chartCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(first.instance.tableRows()).toHaveLength(15);
    first.instance.selectCountry('Tiongkok'); first.instance.selectYear(2026); first.instance.selectMetric('gdp');
    expect(first.instance.tableRows()).toHaveLength(5); expect(first.instance.comparison()[0].row?.status).toBe('proyeksi');
    expect(charts.instances[0].data.datasets[0].label).toContain('miliar USD');
    expect(charts.instances[0].data.datasets[0].backgroundColor).toEqual(['#9db9d3']);
    expect(charts.instances[1].data.labels).toHaveLength(3);
    first.destroy(); expect(charts.instances[0].destroy).toHaveBeenCalledOnce(); expect(charts.instances[1].destroy).not.toHaveBeenCalled(); second.destroy();
  });
});
