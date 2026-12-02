import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { comparisonRows } from './global-trade.model';
import { globalTradePreview } from './global-trade-preview';
import { tradePreview } from '../perdagangan-indonesia/perdagangan-preview';
import { globalPreview } from '../ekonomi-global/global-preview';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any; update = vi.fn(); destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, BarController: {}, BarElement: {}, CategoryScale: {}, LinearScale: {}, LineController: {}, LineElement: {}, PointElement: {}, Tooltip: {} };
});
import { GlobalTradeComponent, GLOBAL_TRADE_PREVIEW_DATA } from './global-trade.component';
function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: GLOBAL_TRADE_PREVIEW_DATA, useValue: globalTradePreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new GlobalTradeComponent()), destroy: () => injector.destroy() };
}
describe('Perdagangan global W12', () => {
  it('keeps example context consistent with other macroeconomic widgets', () => {
    expect(globalTradePreview.context?.exports).toBe(tradePreview.observations.at(-1)?.exports);
    expect(globalTradePreview.context?.imports).toBe(tradePreview.observations.at(-1)?.imports);
    expect(globalTradePreview.context?.chinaGrowth).toBe(globalPreview.observations.find(row => row.country === 'Tiongkok' && row.year === 2025 && row.metric === 'growth')?.value);
    expect(globalTradePreview.volume).toHaveLength(24);
  });
  it('recreates charts with the retained filters when changing views', () => {
    charts.instances.length = 0; const widget = create();
    widget.instance.volumeCanvas = new ElementRef({} as HTMLCanvasElement);
    widget.instance.selectYear(2024); widget.instance.selectFlow('impor'); widget.instance.selectHs('HS 2017'); widget.instance.selectCode('85');
    widget.instance.chartView.set('partners'); widget.instance.volumeCanvas = undefined;
    widget.instance.partnersCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances[0].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[1].data.labels).toEqual(['Tiongkok']);
    expect(charts.instances[1].data.datasets[0].label).toContain('HS 2017');
    widget.instance.chartView.set('commodities'); widget.instance.partnersCanvas = undefined;
    widget.instance.commoditiesCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances[1].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[2].data.labels[0]).toContain('HS 85'); widget.destroy();
  });
  it('opens details and restores focus after Escape', () => {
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
  it('keeps production unavailable and simulation limited to preview', () => {
    const normal = create(false); const preview = create();
    expect(normal.instance.state()).toBe('unavailable'); expect(normal.instance.data()).toBeNull(); expect(preview.instance.data()?.example).toBe(true);
    normal.destroy(); preview.destroy();
  });
  it('filters year, flow and HS without mixing versions and preserves missing and negative values', () => {
    const row = globalTradePreview.comparisons[0];
    expect(comparisonRows([{ ...row, value: NaN }, { ...row, value: -1 }, { ...row, hs: 'HS 2022' }], row.year, row.flow, 'HS 2017').map(item => item.value)).toEqual([null, -1]);
    const widget = create(); widget.instance.selectYear(2024); widget.instance.selectFlow('impor'); widget.instance.selectHs('HS 2017');
    expect(widget.instance.volume().every(item => item.date.startsWith('2024'))).toBe(true);
    expect(widget.instance.comparison().every(item => item.flow === 'impor' && item.hs === 'HS 2017' && item.year === 2024)).toBe(true);
    widget.instance.selectCode('85'); expect(widget.instance.comparison()).toHaveLength(1); expect(widget.instance.comparison()[0].commodity).toContain('HS 85');
    widget.instance.selectHs('unknown'); expect(widget.instance.comparison()).toEqual([]); expect(widget.instance.volume().length).toBeGreaterThan(0); widget.destroy();
  });
  it('updates three charts and cleans up independent instances', () => {
    charts.instances.length = 0; const first = create(); const second = create();
    first.instance.volumeCanvas = new ElementRef({} as HTMLCanvasElement); first.instance.partnersCanvas = new ElementRef({} as HTMLCanvasElement); first.instance.commoditiesCanvas = new ElementRef({} as HTMLCanvasElement);
    second.instance.partnersCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.selectFlow('impor'); first.instance.selectHs('HS 2017');
    expect(charts.instances[1].data.datasets[0].label).toContain('impor'); expect(charts.instances[2].data.datasets[0].label).toContain('HS 2017');
    expect(charts.instances[3].data.datasets[0].label).toContain('ekspor');
    first.destroy(); expect(charts.instances[0].destroy).toHaveBeenCalledOnce(); expect(charts.instances[1].destroy).toHaveBeenCalledOnce(); expect(charts.instances[2].destroy).toHaveBeenCalledOnce(); expect(charts.instances[3].destroy).not.toHaveBeenCalled(); second.destroy();
  });
});
