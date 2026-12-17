import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { changePoints, formatPercent, normalizeObservations } from './inflasi.model';
import { inflationPreview } from './inflasi-preview';

const charts = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    data: any;
    update = vi.fn();
    destroy = vi.fn();
    constructor(_canvas: unknown, config: any) { this.data = config.data; charts.instances.push(this); }
  }
  return { Chart, LineController: {}, LineElement: {}, PointElement: {}, CategoryScale: {}, LinearScale: {}, Tooltip: {} };
});

import { InflasiComponent, INFLASI_PREVIEW_DATA } from './inflasi.component';

function component() {
  const injector = Injector.create({ providers: [{ provide: INFLASI_PREVIEW_DATA, useValue: inflationPreview }] });
  const instance = runInInjectionContext(injector, () => new InflasiComponent());
  instance.data.set(inflationPreview);
  instance.state.set('ready');
  return { instance, destroy: () => injector.destroy() };
}

describe('Inflasi W03', () => {
  it('formats negative values and fills missing months without treating them as zero', () => {
    const rows = normalizeObservations([
      { period: '2026-03', yoy: -0.12, mom: null },
      { period: '2026-01', yoy: 0, mom: 0.3 },
      { period: 'bad', yoy: 3, mom: 1 },
    ]);
    expect(rows.map(row => row.period)).toEqual(['2026-01', '2026-02', '2026-03']);
    expect(rows[1].yoy).toBeNull();
    expect(formatPercent(rows[2].yoy)).toBe('-0,12%');
    expect(formatPercent(null)).toBe('—');
    expect(changePoints(2.4, 2.3)).toBe('+0,10 pp');
    expect(changePoints(2.4, null)).toBe('—');
  });

  it('loads API data and retries after an error', async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce({ ok: true, json: async () => ({ success: true, data: { source: 'BPS', observations: [{ period: '2026-11', yoy: 3.01, mom: -0.04 }] } }) });
    vi.stubGlobal('fetch', fetchMock);
    const base = Injector.create({ providers: [] });
    const widget = runInInjectionContext(base, () => new InflasiComponent());
    await vi.waitFor(() => expect(widget.state()).toBe('error'));
    expect(fetchMock.mock.calls[0][0]).toBe('https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue/makroekonomi/inflasi');
    await widget.load();
    expect(widget.state()).toBe('ready');
    expect(widget.latest()?.mom).toBe(-0.04);
    base.destroy(); vi.unstubAllGlobals();
  });

  it('filters data and destroys charts independently on unmount', () => {
    charts.instances.length = 0;
    const first = component(); const second = component();
    first.instance.data.set({ ...inflationPreview!, observations: inflationPreview!.observations.map(row => row.period === '2026-06' ? { ...row, yoy: null } : row) });
    first.instance.canvas = new ElementRef({} as HTMLCanvasElement);
    second.instance.canvas = new ElementRef({} as HTMLCanvasElement);
    expect(charts.instances).toHaveLength(2);
    expect(charts.instances[0].data.datasets[0].data).toContain(null);
    first.instance.selectMonths(6);
    expect(charts.instances[0].data.labels).toHaveLength(6);
    expect(charts.instances[1].data.labels).toHaveLength(12);
    expect(charts.instances[0].update).toHaveBeenCalledOnce();
    first.destroy();
    expect(charts.instances[0].destroy).toHaveBeenCalledOnce();
    expect(charts.instances[1].destroy).not.toHaveBeenCalled();
    second.instance.canvas = undefined;
    expect(charts.instances[1].destroy).toHaveBeenCalledOnce();
  });

  it('keeps the development data identified as an example', () => {
    const c = component().instance;
    expect(c.state()).toBe('ready');
    expect(c.data()?.example).toBe(true);
    expect(c.data()?.source).toContain('contoh');
    c.state.set('partial'); expect(c.state()).toBe('partial');
    c.state.set('stale'); expect(c.state()).toBe('stale');
    c.state.set('unavailable'); expect(c.state()).toBe('unavailable');
  });
  it('opens details for the selected period and restores focus on Escape', () => {
    vi.useFakeTimers();
    class FocusTarget { focus = vi.fn(); getClientRects = () => [1]; }
    const trigger = new FocusTarget(); const close = new FocusTarget(); const last = new FocusTarget();
    const doc = { activeElement: trigger };
    vi.stubGlobal('HTMLElement', FocusTarget); vi.stubGlobal('document', doc);
    const widget = component();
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
});
