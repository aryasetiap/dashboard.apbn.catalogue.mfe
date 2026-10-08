/**
 * PARTIAL ELEMENTS - Components without routing.
 *
 * Each partial element creates its own Angular application instance,
 * allowing multiple widgets from this remote to run on the same dashboard tab.
 *
 * Use for: widgets, cards, small embeddable components.
 * NOT for: full pages with navigation.
 */
import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideZonelessChangeDetection, NgZone } from '@angular/core';
import { authInterceptor } from '../interceptors/auth.interceptor';

// Import partial components
import { KepatuhanComponent } from '../../features/paging/dashboard-djpk/kepatuhan-pkb/kepatuhan.component';
import { PotensiComponent } from '../../features/paging/dashboard-djpk/potensi-pkb/potensi.component';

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
      style.setAttribute('data-mfe', STYLE_ID);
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
 * Kepatuhan PKB Dashboard partial element.
 * Renders the Tingkat Kepatuhan PKB dashboard as an embeddable widget.
 */
export const defineRemoteDashboardApbnCatalogueKepatuhanPkbPartialElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-kepatuhan-pkb-partial-element',
  component: KepatuhanComponent,
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
  onFirstMount: loadRemoteStyles,
});

/**
 * Potensi PKB Dashboard partial element.
 * Renders the Potensi PKB dashboard as an embeddable widget.
 */
export const defineRemoteDashboardApbnCataloguePotensiPkbPartialElement = createPartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-potensi-pkb-partial-element',
  component: PotensiComponent,
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
  onFirstMount: loadRemoteStyles,
});
