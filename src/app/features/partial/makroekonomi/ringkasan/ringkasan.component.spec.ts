import '@angular/compiler';
import { ElementRef, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it } from 'vitest';
import { summaryIndicators, summaryValue } from './ringkasan.model';
import { summaryPreview } from './ringkasan-preview';
import { growthPreview } from '../pertumbuhan/pertumbuhan-preview';
import { inflationPreview } from '../inflasi/inflasi-preview';
import { monetaryPreview } from '../moneter-kurs/moneter-kurs-preview';
import { commodityPreview } from '../komoditas/komoditas-preview';
import { marketPreview } from '../pasar-sbn/pasar-sbn-preview';
import { RingkasanComponent, SUMMARY_PREVIEW_DATA } from './ringkasan.component';

function create(preview = true) {
  const injector = Injector.create({ providers: [
    { provide: ElementRef, useValue: new ElementRef({}) },
    ...(preview ? [{ provide: SUMMARY_PREVIEW_DATA, useValue: summaryPreview }] : []),
  ] });
  return { instance: runInInjectionContext(injector, () => new RingkasanComponent()), destroy: () => injector.destroy() };
}
describe('Ringkasan makroekonomi W01', () => {
  it('uses six independently unavailable cards without preview', () => {
    const widget = create(false);
    expect(widget.instance.state()).toBe('unavailable');
    expect(widget.instance.indicators()).toHaveLength(6);
    expect(widget.instance.indicators().every(item => item.value === null)).toBe(true);
    widget.destroy();
  });
  it('uses the same simulated values and individual periods as related widgets', () => {
    const rows = summaryIndicators(summaryPreview);
    expect(rows.map(row => row.value)).toEqual([
      growthPreview.observations.at(-1)?.yoy, inflationPreview?.observations.at(-1)?.yoy,
      monetaryPreview.metrics[0].value, monetaryPreview.metrics[1].value,
      marketPreview.series[0].observations.at(-1)?.value, commodityPreview.series[0].observations.at(-1)?.value,
    ]);
    expect(rows[0].period).toContain('Triwulan'); expect(rows[5].period).toContain('bulanan');
    expect(rows[5].description).toContain('bukan ICP');
    expect(rows[0].change).toContain('pp dibanding Triwulan 2 2026');
    expect(rows[3].change).toContain('Rp/USD dibanding');
  });
  it('keeps missing or invalid data independent of other cards', () => {
    const items = summaryIndicators({ ...summaryPreview, indicators: [{ ...summaryPreview.indicators[0], value: NaN }, summaryPreview.indicators[1]] });
    expect(items[0].value).toBeNull(); expect(items[0].change).toBeUndefined(); expect(items[1].value).not.toBeNull();
    expect(items.slice(2).every(item => item.value === null)).toBe(true);
    expect(summaryValue(null)).toBe('—'); expect(summaryValue(15920)).toBe('15.920');
  });
  it('keeps instances independent', () => {
    const first = create(); const second = create();
    first.instance.data.set(null); expect(second.instance.indicators()[0].value).not.toBeNull();
    first.destroy(); second.destroy();
  });
});
