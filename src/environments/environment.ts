import { parentRuntimeApiUrl } from '../runtime/load-runtime-env';

export const environment = {
  production: false,
  // Getters read runtime configuration after env.js loads.
  get apiUrl(): string {
    const configured = window.env?.['dashboardApbnCatalogueApiUrl'];
    return (typeof configured === 'string' && configured.trim()) ||
      parentRuntimeApiUrl('dashboardApbnCatalogueApiUrl') ||
      'https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue';
  },
  get posturApbnApiUrl(): string {
    const configured = window.env?.['dashboardApbnPosturApiUrl'];
    return (typeof configured === 'string' && configured.trim()) ||
      parentRuntimeApiUrl('dashboardApbnPosturApiUrl') ||
      'https://demo-coreapbn.kemenkeu.go.id/api/ag-dipa/api/dashboard-i-account/i-account';
  },
  get makroekonomiApiUrl(): string {
    const configured = window.env?.['dashboardApbnMakroekonomiApiUrl'];
    return (typeof configured === 'string' && configured.trim()) ||
      parentRuntimeApiUrl('dashboardApbnMakroekonomiApiUrl') ||
      'https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue';
  },
};
