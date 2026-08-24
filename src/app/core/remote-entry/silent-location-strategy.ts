import { LocationStrategy, LocationChangeListener } from '@angular/common';
import { Injectable } from '@angular/core';

/**
 * A LocationStrategy that works entirely in memory.
 *
 * When a remote MFE runs as a web-component inside a shell,
 * the SHELL owns the browser URL. The remote must NOT call
 * history.pushState / replaceState, otherwise the two Angular
 * routers will fight over the URL bar.
 *
 * This strategy keeps the remote's router fully functional
 * (redirects, guards, resolvers all work) but routes are
 * resolved against an internal path, not the browser URL.
 *
 * The shell forwards sub-path changes to the remote via
 * CustomEvent — see remote-entry.component.ts for the listener.
 */
@Injectable()
export class SilentLocationStrategy extends LocationStrategy {
  private internalPath = '/';
  private internalState: any = null;
  private baseHref = '/';
  private listeners: LocationChangeListener[] = [];

  /** Set by remote-entry.element.ts before createApplication */
  static initialPath = '/';
  static basePath = '/';

  constructor() {
    super();
    this.internalPath = SilentLocationStrategy.initialPath;
    this.baseHref = SilentLocationStrategy.basePath;
  }

  path(_includeHash?: boolean): string {
    return this.internalPath;
  }

  prepareExternalUrl(internal: string): string {
    // Prepend base for routerLink href generation
    const base = this.baseHref.endsWith('/') ? this.baseHref.slice(0, -1) : this.baseHref;
    return internal.startsWith('/') ? `${base}${internal}` : `${base}/${internal}`;
  }

  getState(): unknown {
    return this.internalState;
  }

  pushState(state: any, _title: string, path: string, _queryParams: string): void {
    this.internalState = state;
    this.internalPath = this.stripBase(path);
    // Do NOT touch browser history
  }

  replaceState(state: any, _title: string, path: string, _queryParams: string): void {
    this.internalState = state;
    this.internalPath = this.stripBase(path);
    // Do NOT touch browser history
  }

  onPopState(fn: LocationChangeListener): void {
    this.listeners.push(fn);
  }

  getBaseHref(): string {
    return this.baseHref;
  }

  forward(): void {
    // No-op: remote doesn't control browser history
  }

  back(): void {
    // No-op: remote doesn't control browser history
  }

  /**
   * Strip the base-href prefix that Angular's Location.go() adds
   * via prepareExternalUrl() before passing to pushState/replaceState.
   * This keeps internalPath clean (e.g. '/overview' not '/starter/overview').
   */
  private stripBase(url: string): string {
    const base = this.baseHref.endsWith('/') ? this.baseHref.slice(0, -1) : this.baseHref;
    if (base && base !== '/' && url.startsWith(base)) {
      return url.substring(base.length) || '/';
    }
    return url;
  }

  /**
   * Called by the shell (via CustomEvent) to navigate the remote
   * to a new sub-path without touching the browser URL.
   */
  simulatePopState(path: string): void {
    this.internalPath = path;
    for (const fn of this.listeners) {
      fn({ type: 'popstate' } as any);
    }
  }
}
