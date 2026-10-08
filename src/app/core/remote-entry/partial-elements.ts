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
