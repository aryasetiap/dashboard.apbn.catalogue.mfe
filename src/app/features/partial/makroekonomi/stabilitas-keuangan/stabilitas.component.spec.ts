import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { stabilityPreview } from './stabilitas-preview';
import { filterMonths } from '../moneter-as/moneter-as.model';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any; update = vi.fn(); destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, CategoryScale: {}, LinearScale: {}, LineController: {}, LineElement: {}, PointElement: {}, Tooltip: {} };
});
import { StabilitasComponent, STABILITY_PREVIEW_DATA } from './stabilitas.component';
function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: STABILITY_PREVIEW_DATA, useValue: stabilityPreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new StabilitasComponent()), destroy: () => injector.destroy() };
}
describe('Stabilitas keuangan W11', () => {
  it('opens selected details and returns focus after Escape', () => {
    vi.useFakeTimers(); class FocusTarget { focus = vi.fn(); getClientRects = () => [1]; }
    const trigger = new FocusTarget(); const close = new FocusTarget(); const last = new FocusTarget(); const doc = { activeElement: trigger };
    vi.stubGlobal('HTMLElement', FocusTarget); vi.stubGlobal('document', doc);
    const widget = create(); widget.instance.detailDialog = new ElementRef({ querySelector: () => close, querySelectorAll: () => [close, last] } as unknown as HTMLElement);
    widget.instance.selectSeries('lps'); widget.instance.openDetails(); vi.runAllTimers();
    expect(widget.instance.selected()?.id).toBe('lps'); expect(close.focus).toHaveBeenCalledOnce();
    doc.activeElement = close; const preventDefault = vi.fn(); widget.instance.onTab({ shiftKey: true, preventDefault } as unknown as Event);
    expect(preventDefault).toHaveBeenCalledOnce(); expect(last.focus).toHaveBeenCalledOnce();
    widget.instance.onEscape(); vi.runAllTimers(); expect(widget.instance.detailOpen()).toBe(false); expect(trigger.focus).toHaveBeenCalledOnce();
    widget.destroy(); vi.unstubAllGlobals(); vi.useRealTimers();
  });
  it('starts unavailable without a provider and includes the example series', () => {
    const normal = create(false); const preview = create();
    expect(normal.instance.state()).toBe('unavailable'); expect(normal.instance.data()).toBeNull();
    expect(preview.instance.data()?.series).toHaveLength(11);
    const lps = preview.instance.data()!.series.find(item => item.id === 'lps')!;
    expect(lps.frequency).toContain('berlaku'); expect(lps.scope).toContain('rupiah');
    expect(lps.observations.at(-1)?.date).toBe('2026-10-01');
    expect(preview.instance.data()!.series.find(item => item.id === 'aset')?.source).toContain('OJK');
    normal.destroy(); preview.destroy();
  });
  it('filters periods and preserves missing or invalid observations as gaps', () => {
    expect(filterMonths([{ date: '2026-01-01', value: 4 }, { date: '2026-08-01', value: NaN }, { date: '2026-11-01', value: null }], 6)).toEqual([{ date: '2026-08-01', value: null }, { date: '2026-11-01', value: null }]);
    const preview = create();
    preview.instance.selectSeries('missing');
    expect(preview.instance.rows()).toEqual([]);
    preview.instance.selectSeries('car');
    expect(preview.instance.rows().length).toBeGreaterThan(0);
    preview.destroy();
  });
  it('updates only the chosen series and disposes independent chart instances', () => {
    charts.instances.length = 0; const first = create(); const second = create();
    first.instance.data.set({ ...stabilityPreview, series: stabilityPreview.series.map(series => series.id === 'npl' ? { ...series, observations: series.observations.map(row => row.date === '2026-08-01' ? { ...row, value: null } : row) } : series) });
    first.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement); second.instance.trendCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.selectSeries('npl'); first.instance.selectMonths(6);
    expect(charts.instances[0].data.datasets[0].label).toContain('NPL');
    expect(charts.instances[0].data.datasets[0].data).toContain(null);
    expect(charts.instances[1].data.datasets[0].label).toContain('Kredit');
    first.instance.selectSeries('lps');
    expect(charts.instances[0].data.datasets[0].stepped).toBe(true);
    first.destroy(); expect(charts.instances[0].destroy).toHaveBeenCalledOnce(); expect(charts.instances[1].destroy).not.toHaveBeenCalled(); second.destroy();
  });
});
