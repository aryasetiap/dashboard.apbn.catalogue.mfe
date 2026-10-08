import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { LocationStrategy } from '@angular/common';
import { RemoteEntryComponent } from './remote-entry.component';
import { SilentLocationStrategy } from './silent-location-strategy';
import { appConfig } from '../../app.config';
import { loadRuntimeEnvironment } from '../../../runtime/load-runtime-env';

/**
 * Each remote uses a UNIQUE element name and define function
 * to avoid collisions when multiple remotes are loaded in the same shell.
 *
 * Convention derived from remoteName in remote.config.json:
 *   remoteDashboardApbnCatalogue → remote-dashboard-apbn-catalogue-element / defineRemoteDashboardApbnCatalogueElement
 *
 * When cloning starter.mfe to create a new remote:
 *   1. Change remoteName in remote.config.json (e.g., remoteNewFeature)
 *   2. Update ELEMENT_NAME to match (e.g., 'remote-new-feature-element')
 *   3. Update function name to match (e.g., defineRemoteNewFeatureElement)
 *   4. Update component selector in remote-entry.component.ts
 *   5. Update style data-mfe attribute below
 *   6. Update export in index.ts
 */

const ELEMENT_NAME = 'remote-dashboard-apbn-catalogue-element';

let initialized = false;

/**
 * Resolves the base URL for remote assets.
 * Uses the current script's origin or falls back to the remoteEntry location.
 */
function getRemoteBaseUrl(): string {
  // Try to detect from existing federation meta
  const remoteEntry = document.querySelector('script[src*="remoteEntry"]') as HTMLScriptElement;
  if (remoteEntry?.src) {
    return new URL('./', remoteEntry.src).href;
  }
  // Fallback: derive from current document scripts or known origin
  try {
    const meta = (globalThis as any).__federation_shared__;
    if (meta) {
      return new URL('./', import.meta.url).href;
    }
  } catch { /* ignore */ }
  return import.meta.url ? new URL('./', import.meta.url).href : '/';
}

export async function defineRemoteDashboardApbnCatalogueElement(options?: { basePath?: string; routePath?: string }) {
  if (initialized || customElements.get(ELEMENT_NAME)) {
    return;
  }

  await loadRuntimeEnvironment();

  // Must be set before createApplication() triggers Angular service instantiation.
  // When loaded via Native Federation in the shell, the remote's polyfills bundle
  // is NOT executed — only the module chunks are imported. Any Angular code that
  // references ngDevMode (e.g. signal() in class field initializers) will throw
  // "ReferenceError: ngDevMode is not defined" unless we guard it here.
  (globalThis as any)['ngDevMode'] = (globalThis as any)['ngDevMode'] ?? false;

  // Inject remote styles inline to comply with CSP.
  // style-src blocks cross-origin <link> elements but permits 'unsafe-inline' <style> tags.
  // fetch() is allowed because connect-src includes http://localhost:*.
  if (!document.querySelector('style[data-mfe="dashboard-apbn-catalogue-styles"]')) {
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
      }
    } catch {
      console.warn('[Dashboard APBN Catalogue Remote] Could not load remote styles');
    }
  }

  let basePath = '';


  let subPath = '';



  if (options?.basePath) {


    basePath = options.basePath;


    subPath = window.location.pathname.slice(options.basePath.length) || '/';


  } else {


    // Standalone fallback


    const segments = window.location.pathname.split('/').filter(Boolean);


    basePath = '/' + (segments[0] || '');


    subPath = '/' + segments.slice(1).join('/') || '/';


  }



  if (!subPath || subPath === '//') {


    subPath = '/';


  }



  // Configure SilentLocationStrategy so remote router doesn't touch browser URL


  SilentLocationStrategy.basePath = basePath;


  SilentLocationStrategy.initialPath = subPath;

  const app = await createApplication({
    providers: [
      ...appConfig.providers,
      { provide: LocationStrategy, useClass: SilentLocationStrategy },
    ],
  });
  const element = createCustomElement(RemoteEntryComponent, {
    injector: app.injector,
  });

  customElements.define(ELEMENT_NAME, element);
  initialized = true;
}

// Re-export paging and partial elements for ng-weld access via './WebComponent' expose key
export * from './paging-elements';
export * from './partial-elements';
