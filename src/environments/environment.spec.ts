import { afterEach, describe, expect, it, vi } from 'vitest';
import { environment as development } from './environment';
import { environment as production } from './environment.prod';

afterEach(() => vi.unstubAllGlobals());

describe.each([
  [development, 'https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue'],
  [production, 'https://coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue'],
])('runtime API URL', (environment, fallback) => {
  it('uses the current window, then the parent, then the fallback', () => {
    const current = { env: { dashboardApbnCatalogueApiUrl: ' current ' }, parent: { env: { dashboardApbnCatalogueApiUrl: ' parent ' } } };
    vi.stubGlobal('window', current);
    expect(environment.apiUrl).toBe('current');
    current.env.dashboardApbnCatalogueApiUrl = ' ';
    expect(environment.apiUrl).toBe('parent');
    current.parent.env.dashboardApbnCatalogueApiUrl = '';
    expect(environment.apiUrl).toBe(fallback);
  });

  it('uses the fallback when a cross-origin parent cannot be read', () => {
    vi.stubGlobal('window', { env: {}, get parent() { throw new Error('Access denied'); } });
    expect(environment.apiUrl).toBe(fallback);
  });
});
