import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadRuntimeEnvironment } from './load-runtime-env';

afterEach(() => {
  document.querySelectorAll('script[data-dashboard-apbn-catalogue-runtime-env]').forEach(script => script.remove());
  delete window.env;
  vi.restoreAllMocks();
});

describe('runtime environment loading', () => {
  it('loads the remote configuration when only an unrelated URL exists', async () => {
    window.env = { dashboardApbnCatalogueApiUrl: 'https://catalogue.example' };
    const append = vi.spyOn(document.head, 'appendChild').mockImplementation(node => {
      queueMicrotask(() => node.dispatchEvent(new Event('load')));
      return node;
    });
    await loadRuntimeEnvironment('dashboardApbnMakroekonomiApiUrl');
    expect(append).toHaveBeenCalledOnce();
  });

  it('does not load the remote configuration when the requested URL exists', async () => {
    window.env = { dashboardApbnMakroekonomiApiUrl: 'https://macro.example' };
    const append = vi.spyOn(document.head, 'appendChild');
    await loadRuntimeEnvironment('dashboardApbnMakroekonomiApiUrl');
    expect(append).not.toHaveBeenCalled();
  });
});
