// Must be the FIRST polyfill entry in angular.json.
// Defines ngDevMode before any Angular code runs in the polyfills chunk.
//
// Without this, Angular APIs like signal() throw:
//   "ReferenceError: ngDevMode is not defined"
// when loaded via Native Federation because esbuild bundles Angular service
// code (e.g. class field initializers that call signal()) into the polyfills
// chunk, which executes before main.ts can set ngDevMode.
(globalThis as any)['ngDevMode'] = (globalThis as any)['ngDevMode'] ?? false;
