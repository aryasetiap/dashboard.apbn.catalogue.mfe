import { Injectable, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { getShellAuthContext, SHELL_PERMISSIONS_EVENT } from '../auth/shell-auth-context';

/**
 * Permission Service - manages user permissions for UI access control.
 *
 * Permissions are loaded from the shell auth context after login.
 * Use this service to check permissions programmatically,
 * or use the directives/pipe for template-based access control.
 *
 * @example
 * ```typescript
 * private permissions = inject(PermissionService);
 *
 * canCreate = this.permissions.hasPermission('iam:users:create');
 * canManage = this.permissions.hasAnyPermission(['iam:users:update', 'iam:users:delete']);
 * ```
 */
@Injectable({
  providedIn: 'root',
})
export class PermissionService {
  private readonly permissionsSubject = new BehaviorSubject<Set<string>>(new Set());
  private readonly permissionsListener = () => this.loadFromStorage();

  /** Observable of current permissions set */
  readonly permissions$ = this.permissionsSubject.asObservable();

  /** Current permissions as a signal */
  private readonly _permissions = signal<Set<string>>(new Set());

  /** Reactive signal of current permissions */
  readonly permissions = this._permissions.asReadonly();

  constructor() {
    document.addEventListener(SHELL_PERMISSIONS_EVENT, this.permissionsListener);
    this.loadFromStorage();
  }

  /**
   * Load permissions from an array of permission strings.
   * Replaces all existing permissions.
   */
  loadPermissions(permissions: string[]): void {
    const permSet = new Set(permissions);
    this._permissions.set(permSet);
    this.permissionsSubject.next(permSet);
  }

  /**
   * Add permissions without replacing existing ones.
   */
  addPermissions(permissions: string[]): void {
    const current = new Set(this._permissions());
    permissions.forEach((p) => current.add(p));
    this._permissions.set(current);
    this.permissionsSubject.next(current);
  }

  /**
   * Remove specific permissions.
   */
  removePermissions(permissions: string[]): void {
    const current = new Set(this._permissions());
    permissions.forEach((p) => current.delete(p));
    this._permissions.set(current);
    this.permissionsSubject.next(current);
  }

  /**
   * Clear all permissions (e.g., on logout).
   */
  flushPermissions(): void {
    this._permissions.set(new Set());
    this.permissionsSubject.next(new Set());
  }

  /**
   * Check if user has a specific permission.
   */
  hasPermission(permission: string): boolean {
    return this._permissions().has(permission);
  }

  /**
   * Check if user has ANY of the given permissions (OR logic).
   */
  hasAnyPermission(permissions: string[]): boolean {
    const current = this._permissions();
    return permissions.some((p) => current.has(p));
  }

  /**
   * Check if user has ALL of the given permissions (AND logic).
   */
  hasAllPermissions(permissions: string[]): boolean {
    const current = this._permissions();
    return permissions.every((p) => current.has(p));
  }

  /**
   * Get all current permissions as an array.
   */
  getPermissions(): string[] {
    return Array.from(this._permissions());
  }

  /**
   * Load permissions from the shell auth context.
   * Called on service init and can be called manually after login.
   */
  loadFromStorage(): void {
    try {
      const permissions = getShellAuthContext().permissions || [];
      this.loadPermissions(permissions);
    } catch {
      // Silent fail - no permissions loaded
    }
  }
}
