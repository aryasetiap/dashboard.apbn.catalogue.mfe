import { afterEach, describe, expect, it, vi } from 'vitest';
import { environment as development } from './environment';
import { environment as production } from './environment.prod';

afterEach(() => vi.unstubAllGlobals());

describe.each([
  [development, 'https://demo-coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue'],
  [production, 'https://coreapbn.kemenkeu.go.id/api/dashboard-apbn-catalogue'],
])('runtime API URL', (environment, fallback) => {
  it.each([
    ['dev-satu.kemenkeu.go.id', 'demo-coreapbn.kemenkeu.go.id'],
    ['demo-coreapbn.kemenkeu.go.id', 'demo-coreapbn.kemenkeu.go.id'],
    ['satu.kemenkeu.go.id', 'coreapbn.kemenkeu.go.id'],
    ['coreapbn.kemenkeu.go.id', 'coreapbn.kemenkeu.go.id'],
  ])('routes requests on %s to %s', (hostname, apiHost) => {
    vi.stubGlobal('window', { location: { hostname }, env: {} });
    expect(environment.apiUrl).toBe(`https://${apiHost}/api/dashboard-apbn-catalogue`);
  });

  it('prioritizes runtime configuration over the host fallback', () => {
    vi.stubGlobal('window', { location: { hostname: 'dev-satu.kemenkeu.go.id' }, env: { dashboardApbnCatalogueApiUrl: 'https://configured.example' } });
    expect(environment.apiUrl).toBe('https://configured.example');
  });

  it('uses the configured URL for other hosts', () => {
    vi.stubGlobal('window', { location: { hostname: 'localhost' }, env: { dashboardApbnCatalogueApiUrl: 'http://localhost:5000' } });
    expect(environment.apiUrl).toBe('http://localhost:5000');
  });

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
