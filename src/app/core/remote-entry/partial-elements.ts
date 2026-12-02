/**
 * PARTIAL ELEMENTS - Components without routing.
 *
 * Each partial element creates its own Angular application instance,
 * allowing multiple widgets from this remote to run on the same dashboard tab.
 *
 * Use for: widgets, cards, small embeddable components.
 * NOT for: full pages with navigation.
 *
 * Convention: remote-dashboard-apbn-catalogue-partial-{name}-element
 */
import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideZonelessChangeDetection, NgZone } from '@angular/core';
import { authInterceptor } from '../interceptors/auth.interceptor';

// Import partial components
import { PosturApbnWidgetComponent } from '../../features/partial/postur-apbn/postur-apbn-widget.component';
import { AsumsiApbnWidgetComponent } from '../../features/partial/asumsi-apbn/asumsi-apbn-widget.component';

/**
 * Inject remote styles into the document head if not already present.
 */
async function loadRemoteStyles(): Promise<void> {
  const STYLE_ID = 'dashboard-apbn-catalogue-styles';
  if (document.querySelector(`style[data-mfe="${STYLE_ID}"]`)) {
    return;
  }

  try {
    const baseUrl = new URL('./', import.meta.url).href;
    const cssUrl = new URL('styles.css', baseUrl).href;
    const resp = await fetch(cssUrl);
    if (resp.ok) {
      const css = await resp.text();
      const style = document.createElement('style');
      style.dataset['mfe'] = STYLE_ID;
      style.textContent = css;
      document.head.appendChild(style);
    }
  } catch {
    console.warn('[Dashboard APBN Catalogue] Could not load remote styles');
  }
}

/**
 * Run a callback outside of Angular zone if one exists.
 * Prevents NG0909 errors when shell app uses Zone.js.
 */
function runOutsideAngular<T>(fn: () => T): T {
  const currentZone = (globalThis as any).Zone?.current;
  const angularZone = currentZone?.get('NgZoneInstance') as NgZone | undefined;

  if (angularZone) {
    return angularZone.runOutsideAngular(fn);
  }
  return fn();
}

/**
 * Custom partial element factory that works with both zoned and zoneless shells.
 */
function createPartialElement(config: {
  elementTag: string;
  component: any;
  providers?: any[];
  onFirstMount?: () => Promise<void>;
}) {
  let initialized = false;

  return async function defineElement(): Promise<void> {
    if (initialized || customElements.get(config.elementTag)) {
      return;
    }

    if (config.onFirstMount) {
      await config.onFirstMount();
    }

    await runOutsideAngular(async () => {
      const app = await createApplication({
        providers: [
          provideZonelessChangeDetection(),
          ...(config.providers ?? []),
        ],
      });

      const element = createCustomElement(config.component, {
        injector: app.injector,
      });

      customElements.define(config.elementTag, element);
    });

    initialized = true;
  };
}

// ============================================================================
// PARTIAL ELEMENT EXPORTS
// ============================================================================

/**
 * Postur APBN Widget partial element.
 * Renders the Postur APBN table as an embeddable widget.
 */
export const defineRemoteDashboardApbnCataloguePartialPosturApbnElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-postur-apbn-element',
  component: PosturApbnWidgetComponent,
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
  onFirstMount: loadRemoteStyles,
});

/**
 * Asumsi APBN Widget partial element.
 * Renders the Asumsi APBN table as an embeddable widget.
 */
export const defineRemoteDashboardApbnCataloguePartialAsumsiApbnElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-asumsi-apbn-element',
  component: AsumsiApbnWidgetComponent,
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
  onFirstMount: loadRemoteStyles,
});


import { InflasiComponent, INFLASI_PREVIEW_DATA } from '../../features/partial/makroekonomi/inflasi/inflasi.component';
import { inflationPreview } from '../../features/partial/makroekonomi/inflasi/inflasi-preview';
import { PertumbuhanComponent, PERTUMBUHAN_PREVIEW_DATA } from '../../features/partial/makroekonomi/pertumbuhan/pertumbuhan.component';
import { growthPreview } from '../../features/partial/makroekonomi/pertumbuhan/pertumbuhan-preview';
import { MoneterKursComponent, MONETARY_PREVIEW_DATA } from '../../features/partial/makroekonomi/moneter-kurs/moneter-kurs.component';
import { monetaryPreview } from '../../features/partial/makroekonomi/moneter-kurs/moneter-kurs-preview';
import { PerdaganganComponent, TRADE_PREVIEW_DATA } from '../../features/partial/makroekonomi/perdagangan-indonesia/perdagangan.component';
import { tradePreview } from '../../features/partial/makroekonomi/perdagangan-indonesia/perdagangan-preview';
import { KomoditasComponent, COMMODITY_PREVIEW_DATA } from '../../features/partial/makroekonomi/komoditas/komoditas.component';
import { commodityPreview } from '../../features/partial/makroekonomi/komoditas/komoditas-preview';
import { PasarSbnComponent, MARKET_PREVIEW_DATA } from '../../features/partial/makroekonomi/pasar-sbn/pasar-sbn.component';
import { marketPreview } from '../../features/partial/makroekonomi/pasar-sbn/pasar-sbn-preview';
import { RingkasanComponent, SUMMARY_PREVIEW_DATA } from '../../features/partial/makroekonomi/ringkasan/ringkasan.component';
import { summaryPreview } from '../../features/partial/makroekonomi/ringkasan/ringkasan-preview';
import { SosialComponent, SOCIAL_PREVIEW_DATA } from '../../features/partial/makroekonomi/ketenagakerjaan-kemiskinan/sosial.component';
import { socialPreview } from '../../features/partial/makroekonomi/ketenagakerjaan-kemiskinan/sosial-preview';
import { GlobalComponent, GLOBAL_PREVIEW_DATA } from '../../features/partial/makroekonomi/ekonomi-global/global.component';
import { globalPreview } from '../../features/partial/makroekonomi/ekonomi-global/global-preview';
import { MoneterAsComponent, US_MONETARY_PREVIEW_DATA } from '../../features/partial/makroekonomi/moneter-as/moneter-as.component';
import { usMonetaryPreview } from '../../features/partial/makroekonomi/moneter-as/moneter-as-preview';

export const defineRemoteDashboardApbnCataloguePartialInflasiElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-inflasi-element',
  component: InflasiComponent,
  providers: [{ provide: INFLASI_PREVIEW_DATA, useValue: inflationPreview }],
  onFirstMount: loadRemoteStyles,
});

export const defineRemoteDashboardApbnCataloguePartialPertumbuhanElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-pertumbuhan-element',
  component: PertumbuhanComponent,
  providers: [{ provide: PERTUMBUHAN_PREVIEW_DATA, useValue: growthPreview }],
  onFirstMount: loadRemoteStyles,
});

export const defineRemoteDashboardApbnCataloguePartialMoneterKursElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-moneter-kurs-element',
  component: MoneterKursComponent,
  providers: [{ provide: MONETARY_PREVIEW_DATA, useValue: monetaryPreview }],
  onFirstMount: loadRemoteStyles,
});

export const defineRemoteDashboardApbnCataloguePartialPerdaganganIndonesiaElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-perdagangan-indonesia-element',
  component: PerdaganganComponent,
  providers: [{ provide: TRADE_PREVIEW_DATA, useValue: tradePreview }],
  onFirstMount: loadRemoteStyles,
});

export const defineRemoteDashboardApbnCataloguePartialKomoditasElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-komoditas-element',
  component: KomoditasComponent,
  providers: [{ provide: COMMODITY_PREVIEW_DATA, useValue: commodityPreview }],
  onFirstMount: loadRemoteStyles,
});

export const defineRemoteDashboardApbnCataloguePartialPasarSbnElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-pasar-sbn-element', component: PasarSbnComponent,
  providers: [{ provide: MARKET_PREVIEW_DATA, useValue: marketPreview }], onFirstMount: loadRemoteStyles,
});

export const defineRemoteDashboardApbnCataloguePartialRingkasanMakroekonomiElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-ringkasan-makroekonomi-element', component: RingkasanComponent,
  providers: [{ provide: SUMMARY_PREVIEW_DATA, useValue: summaryPreview }], onFirstMount: loadRemoteStyles,
});

export const defineRemoteDashboardApbnCataloguePartialKetenagakerjaanKemiskinanElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-ketenagakerjaan-kemiskinan-element', component: SosialComponent,
  providers: [{ provide: SOCIAL_PREVIEW_DATA, useValue: socialPreview }], onFirstMount: loadRemoteStyles,
});

export const defineRemoteDashboardApbnCataloguePartialEkonomiGlobalElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-ekonomi-global-element', component: GlobalComponent,
  providers: [{ provide: GLOBAL_PREVIEW_DATA, useValue: globalPreview }], onFirstMount: loadRemoteStyles,
});

export const defineRemoteDashboardApbnCataloguePartialMoneterAsElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-moneter-as-element', component: MoneterAsComponent,
  providers: [{ provide: US_MONETARY_PREVIEW_DATA, useValue: usMonetaryPreview }], onFirstMount: loadRemoteStyles,
});

import { StabilitasComponent, STABILITY_PREVIEW_DATA } from '../../features/partial/makroekonomi/stabilitas-keuangan/stabilitas.component';
import { stabilityPreview } from '../../features/partial/makroekonomi/stabilitas-keuangan/stabilitas-preview';

export const defineRemoteDashboardApbnCataloguePartialStabilitasKeuanganElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-stabilitas-keuangan-element', component: StabilitasComponent,
  providers: [{ provide: STABILITY_PREVIEW_DATA, useValue: stabilityPreview }], onFirstMount: loadRemoteStyles,
});

import { GlobalTradeComponent, GLOBAL_TRADE_PREVIEW_DATA } from '../../features/partial/makroekonomi/perdagangan-global/global-trade.component';
import { globalTradePreview } from '../../features/partial/makroekonomi/perdagangan-global/global-trade-preview';

export const defineRemoteDashboardApbnCataloguePartialPerdaganganGlobalElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-partial-perdagangan-global-element', component: GlobalTradeComponent,
  providers: [{ provide: GLOBAL_TRADE_PREVIEW_DATA, useValue: globalTradePreview }], onFirstMount: loadRemoteStyles,
});
