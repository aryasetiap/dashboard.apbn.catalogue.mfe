declare global {
  interface Window {
    env?: Record<string, string | boolean | undefined>;
  }
}

const RUNTIME_ENV_SCRIPT_ATTR = 'data-dashboard-apbn-catalogue-runtime-env';

export function parentRuntimeApiUrl(key: string): string | undefined {
  try {
    const value = window.parent !== window ? window.parent.env?.[key] : undefined;
    return typeof value === 'string' ? value.trim() : undefined;
  } catch {
    return undefined;
  }
}

function hasRuntimeApiUrl(key?: string): boolean {
  if (key) return Boolean(window.env?.[key] || parentRuntimeApiUrl(key));
  return Boolean(
    window.env?.['dashboardApbnCatalogueApiUrl'] ||
      window.env?.['dashboardApbnPosturApiUrl'] ||
      window.env?.['dashboardApbnMakroekonomiApiUrl'] ||
      parentRuntimeApiUrl('dashboardApbnCatalogueApiUrl') ||
      parentRuntimeApiUrl('dashboardApbnPosturApiUrl') ||
      parentRuntimeApiUrl('dashboardApbnMakroekonomiApiUrl'),
  );
}

export async function loadRuntimeEnvironment(key?: string): Promise<void> {
  if (hasRuntimeApiUrl(key)) {
    return;
  }

  const existingScript = document.querySelector(
    `script[${RUNTIME_ENV_SCRIPT_ATTR}]`,
  ) as HTMLScriptElement | null;

  if (existingScript) {
    if (existingScript.dataset['loaded'] === 'true' || hasRuntimeApiUrl(key)) {
      return;
    }

    await new Promise<void>((resolve, reject) => {
      existingScript.addEventListener('load', () => resolve(), { once: true });
      existingScript.addEventListener('error', () => reject(new Error('Failed to load env.js')), {
        once: true,
      });
    });
    return;
  }

  const script = document.createElement('script');
  script.src = new URL('env.js', import.meta.url).href;
  script.async = false;
  script.setAttribute(RUNTIME_ENV_SCRIPT_ATTR, 'true');

  await new Promise<void>((resolve, reject) => {
    script.addEventListener(
      'load',
      () => {
        script.dataset['loaded'] = 'true';
        resolve();
      },
      { once: true },
    );
    script.addEventListener('error', () => reject(new Error('Failed to load env.js')), {
      once: true,
    });
    document.head.appendChild(script);
  });
}
