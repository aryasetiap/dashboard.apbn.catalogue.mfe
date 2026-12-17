import { afterEach, describe, expect, it, vi } from 'vitest';
import { environment as development } from './environment';
import { environment as production } from './environment.prod';

afterEach(() => vi.unstubAllGlobals());

describe.each([
  [development, 'demo-coreapbn'],
  [production, 'coreapbn'],
])('runtime API configuration', (environment, host) => {
  it.each([
    ['apiUrl', 'dashboardApbnCatalogueApiUrl', '/api/dashboard-apbn-catalogue'],
    ['posturApbnApiUrl', 'dashboardApbnPosturApiUrl', '/api/ag-dipa/api/dashboard-i-account/i-account'],
    ['makroekonomiApiUrl', 'dashboardApbnMakroekonomiApiUrl', '/api/dashboard-apbn-catalogue'],
  ] as const)('resolves %s independently', (getter, key, path) => {
    const current = { env: { [key]: ' current ' }, parent: { env: { [key]: ' parent ' } } };
    vi.stubGlobal('window', current);
    expect(environment[getter]).toBe('current');
    current.env[key] = ' ';
    expect(environment[getter]).toBe('parent');
    current.parent.env[key] = '';
    expect(environment[getter]).toBe(`https://${host}.kemenkeu.go.id${path}`);
  });

  it('uses fallbacks when a cross-origin parent cannot be read', () => {
    vi.stubGlobal('window', { env: {}, get parent() { throw new Error('Access denied'); } });
    expect(environment.apiUrl).toBe(`https://${host}.kemenkeu.go.id/api/dashboard-apbn-catalogue`);
    expect(environment.posturApbnApiUrl).toBe(`https://${host}.kemenkeu.go.id/api/ag-dipa/api/dashboard-i-account/i-account`);
    expect(environment.makroekonomiApiUrl).toBe(`https://${host}.kemenkeu.go.id/api/dashboard-apbn-catalogue`);
  });
});
