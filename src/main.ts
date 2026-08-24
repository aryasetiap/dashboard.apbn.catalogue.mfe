import { initFederation } from '@angular-architects/native-federation';
import { loadRuntimeEnvironment } from './runtime/load-runtime-env';

// Define ngDevMode globally if not defined (fix for Angular 20+)
(globalThis as any).ngDevMode = typeof ngDevMode === 'undefined' || ngDevMode;

// Remote MFE — no other remotes to load, pass empty manifest.
// main.ts only runs in standalone mode (http://localhost:PORT).
// When loaded by the shell, main.ts is bypassed entirely;
// the shell directly imports the exposed ./WebComponent module.
initFederation({})
  .catch((err: unknown) => console.error(err))
  .then(() => loadRuntimeEnvironment())
  .then(() => import('./bootstrap'))
  .catch((err: unknown) => console.error(err));
