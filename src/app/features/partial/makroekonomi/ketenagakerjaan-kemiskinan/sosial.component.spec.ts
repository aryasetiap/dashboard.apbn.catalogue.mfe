import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { normalizeSurveys, surveyLabel, surveyValue, parseSocialResponse } from './sosial.model';
import { socialPreview } from './sosial-preview';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any; update = vi.fn(); destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, CategoryScale: {}, LinearScale: {}, LineController: {}, LineElement: {}, PointElement: {}, Tooltip: {} };
});
import { SosialComponent, SOCIAL_PREVIEW_DATA } from './sosial.component';
function create(preview = true) {
  const injector = Injector.create({ providers: preview ? [{ provide: SOCIAL_PREVIEW_DATA, useValue: socialPreview }] : [] });
  return { instance: runInInjectionContext(injector, () => new SosialComponent()), destroy: () => injector.destroy() };
}
describe('Ketenagakerjaan dan kemiskinan W08', () => {
  it('switches charts without losing the selected period', () => {
    charts.instances.length = 0; const widget = create();
    widget.instance.unemploymentCanvas = new ElementRef({} as HTMLCanvasElement);
    widget.instance.selectPeriods(4); widget.instance.selected.set('poverty');
    widget.instance.unemploymentCanvas = undefined;
    widget.instance.povertyCanvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances[0].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[1].data.labels).toHaveLength(4); widget.destroy();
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
  it('sorts surveys without inventing periods and accepts omitted values', () => {
    const rows = normalizeSurveys([{ period: '2026-08', value: 5 }, { period: '2025-11', value: NaN }, { period: '2026-13', value: 2 }]);
    expect(rows).toEqual([{ period: '2025-11', value: null }, { period: '2026-08', value: 5 }]);
    expect(surveyLabel(rows[1].period)).toBe('Agustus 2026'); expect(surveyValue(null)).toBe('\u2014');
    expect(surveyValue(4.75)).toBe('4,75%'); expect(surveyValue(8.07)).toBe('8,07%');
    expect(parseSocialResponse({ source: 'BPS', unemployment: [{ period: '2026-08' }], poverty: [] })?.unemployment[0].value).toBeNull();
    expect(parseSocialResponse({ source: 'BPS', unemployment: [], poverty: [], iloUnemployment: [{ period: '2025', value: 3.237 }] })?.iloUnemployment?.[0].period).toBe('2025');
    expect(parseSocialResponse({ source: 'BPS', unemployment: [{ period: '2026-13', value: 1 }], poverty: [] })).toBeNull();
  });
  it('loads API data independently and retries failures', async () => {
    vi.stubGlobal('window', { __shellAuthContext: { accessToken: null } });
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true, json: async () => ({ success: true, data: { source: 'BPS', unemployment: [], poverty: [{ period: '2026-03', value: 8.07 }] } }) });
    vi.stubGlobal('fetch', fetchMock);
    const widget = create(false); await vi.waitFor(() => expect(widget.instance.state()).toBe('error'));
    await widget.instance.load(); expect(widget.instance.state()).toBe('partial'); expect(widget.instance.selected()).toBe('poverty');
    expect(widget.instance.poverty()[0].value).toBe(8.07); widget.destroy(); vi.unstubAllGlobals();
  });
  it('filters both graphs and destroys each instance independently', () => {
    charts.instances.length = 0; const first = create(); const second = create();
    first.instance.unemploymentCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.povertyCanvas = new ElementRef({} as HTMLCanvasElement);
    second.instance.unemploymentCanvas = new ElementRef({} as HTMLCanvasElement);
    first.instance.selectPeriods(4); expect(charts.instances[0].data.labels).toHaveLength(4); expect(charts.instances[1].data.labels).toHaveLength(4);
    expect(charts.instances[2].data.labels).toHaveLength(8);
    first.destroy(); expect(charts.instances[0].destroy).toHaveBeenCalledOnce(); expect(charts.instances[1].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[2].destroy).not.toHaveBeenCalled(); second.destroy();
  });
});

