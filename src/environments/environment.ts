/**
 * `apiUrl` is a GETTER, not a value.
 *
 * When the shell embeds this remote it imports './WebComponent' — our
 * index.html, and the <script src="env.js"> in it, are never loaded. The
 * module graph (WebComponent -> paging-elements -> PotensiComponent ->
 * CatalogueService -> this file) is fully evaluated before any define*()
 * function body runs, so loadRuntimeEnvironment() always injects env.js too
 * late for a plain object literal: the value would already be frozen and
 * DASHBOARD_APBN_CATALOGUE_API_URL would have no effect.
 *
 * A getter re-reads window.env on every access, which is always after env.js
 * has landed.
 *
 * For known shell hosts, the host selects the catalogue API.
 * For other hosts, the runtime configuration and fallback apply.
 * Contract with OpenShift:
 *   - DASHBOARD_APBN_CATALOGUE_API_URL set (production) -> that URL wins.
 *   - variable not set (demo)                           -> the demo fallback
 *     below is used, so demo never needs configuring.
 * docker-entrypoint.sh must leave the value EMPTY when the variable is unset;
 * any placeholder it writes would shadow this fallback.
 */
import { parentRuntimeApiUrl } from '../runtime/load-runtime-env';

const DEMO_API_URL = 'https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue';
const DEMO_POSTUR_APBN_API_URL = 'https://demo-coreapbn.kemenkeu.go.id/api/ag-dipa/api/dashboard-i-account/i-account';
const LOCAL_MAKROEKONOMI_API_URL = 'http://localhost:5001/api/dashboard-apbn-catalogue';

export const environment = {
  production: false,
  get apiUrl(): string {
    switch (window.location?.hostname) {
      case 'dev-satu.kemenkeu.go.id':
      case 'demo-coreapbn.kemenkeu.go.id':
        return 'https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue';
      case 'satu.kemenkeu.go.id':
      case 'coreapbn.kemenkeu.go.id':
        return 'https://coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue';
    }
    const configured = window.env?.['dashboardApbnCatalogueApiUrl'];
    if (typeof configured === 'string' && configured.trim()) {
      return configured.trim();
    }
    const parentConfigured = parentRuntimeApiUrl();
    if (typeof parentConfigured === 'string' && parentConfigured.trim()) {
      return parentConfigured.trim();
    }
    return DEMO_API_URL;
  },
  get posturApbnApiUrl(): string {
    const configured = window.env?.['dashboardApbnPosturApiUrl'];
    return typeof configured === 'string' && configured.trim() ? configured.trim() : DEMO_POSTUR_APBN_API_URL;
  },
  get makroekonomiApiUrl(): string {
    const configured = window.env?.['dashboardApbnMakroekonomiApiUrl'];
    return typeof configured === 'string' && configured.trim() ? configured.trim() : LOCAL_MAKROEKONOMI_API_URL;
  },
};
