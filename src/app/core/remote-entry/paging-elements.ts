/**
 * PAGING ELEMENTS - Separate custom elements for each route.
 *
 * Each element renders a specific page from the app without internal routing.
 * This allows the shell to pick a specific page via elementTag, without needing
 * to send navigation events or use acceptsRoutes.
 *
 * Convention: remote-dashboard-apbn-catalogue-{route}-element / defineRemoteDashboardApbnCatalogue{Route}Element
 */
import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { NgZone, Component, ViewEncapsulation } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { loadRuntimeEnvironment } from '../../../runtime/load-runtime-env';
import { authInterceptor } from '../interceptors/auth.interceptor';

// Import page components directly
import { PotensiComponent } from '../../features/paging/dashboard-djpk/potensi-pkb/potensi.component';
import { KepatuhanComponent } from '../../features/paging/dashboard-djpk/kepatuhan-pkb/kepatuhan.component';

// ─────────────────────────────────────────────────────────────────────────────
// Shared utilities
// ─────────────────────────────────────────────────────────────────────────────

function getRemoteBaseUrl(): string {
  const remoteEntry = document.querySelector('script[src*="remoteEntry"]') as HTMLScriptElement;
  if (remoteEntry?.src) {
    return new URL('./', remoteEntry.src).href;
  }
  try {
    const meta = (globalThis as any).__federation_shared__;
    if (meta) {
      return new URL('./', import.meta.url).href;
    }
  } catch { /* ignore */ }
  return import.meta.url ? new URL('./', import.meta.url).href : '/';
}

function runOutsideAngular<T>(fn: () => T): T {
  const currentZone = (globalThis as any).Zone?.current;
  const angularZone = currentZone?.get('NgZoneInstance') as NgZone | undefined;
  if (angularZone) {
    return angularZone.runOutsideAngular(fn);
  }
  return fn();
}

let stylesLoaded = false;
async function loadRemoteStyles(): Promise<void> {
  if (stylesLoaded || document.querySelector('style[data-mfe="dashboard-apbn-catalogue-styles"]')) {
    stylesLoaded = true;
    return;
  }
  const baseUrl = getRemoteBaseUrl();
  try {
    const cssUrl = new URL('styles.css', baseUrl).href;
    const resp = await fetch(cssUrl);
    if (resp.ok) {
      const css = await resp.text();
      const style = document.createElement('style');
      style.setAttribute('data-mfe', 'dashboard-apbn-catalogue-styles');
      style.textContent = css;
      document.head.appendChild(style);
      stylesLoaded = true;
    }
  } catch {
    console.warn('[Dashboard APBN Catalogue] Could not load remote styles');
  }
}

const registeredElements = new Set<string>();

// ─────────────────────────────────────────────────────────────────────────────
// Wrapper components for each page (statically defined templates)
// ─────────────────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-potensi-pkb-wrapper',
  standalone: true,
  imports: [PotensiComponent],
  template: `<app-potensi />`,
  styles: [`:host { display: block; width: 100%; height: 100%; }`],
  encapsulation: ViewEncapsulation.None,
})
class PotensiPkbWrapperComponent {}

@Component({
  selector: 'app-kepatuhan-pkb-wrapper',
  standalone: true,
  imports: [KepatuhanComponent],
  template: `<app-kepatuhan />`,
  styles: [`:host { display: block; width: 100%; height: 100%; }`],
  encapsulation: ViewEncapsulation.None,
})
class KepatuhanPkbWrapperComponent {}

// ─────────────────────────────────────────────────────────────────────────────
// Generic factory to register a custom element
// ─────────────────────────────────────────────────────────────────────────────

async function registerPagingElement(elementTag: string, wrapperComponent: any): Promise<void> {
  if (registeredElements.has(elementTag) || customElements.get(elementTag)) {
    return;
  }

  await loadRuntimeEnvironment();
  (globalThis as any)['ngDevMode'] = (globalThis as any)['ngDevMode'] ?? false;
  await loadRemoteStyles();

  await runOutsideAngular(async () => {
    const app = await createApplication({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
      ],
    });

    const element = createCustomElement(wrapperComponent, {
      injector: app.injector,
    });

    customElements.define(elementTag, element);
    registeredElements.add(elementTag);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Exported define functions for each route element
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Potensi PKB Dashboard page element.
 * Renders the Potensi PKB dashboard as a standalone custom element.
 */
export async function defineRemoteDashboardApbnCataloguePotensiPkbElement(): Promise<void> {
  await registerPagingElement('remote-dashboard-apbn-catalogue-potensi-pkb-element', PotensiPkbWrapperComponent);
}

/**
 * Kepatuhan PKB Dashboard page element.
 * Renders the Tingkat Kepatuhan PKB dashboard as a standalone custom element.
 */
export async function defineRemoteDashboardApbnCatalogueKepatuhanPkbElement(): Promise<void> {
  await registerPagingElement('remote-dashboard-apbn-catalogue-kepatuhan-pkb-element', KepatuhanPkbWrapperComponent);
}
