import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PermissionService } from './permission.service';

/**
 * Route guard factory that checks permissions before activating a route.
 *
 * @example
 * ```typescript
 * {
 *   path: 'users',
 *   component: UsersComponent,
 *   canActivate: [permissionGuard('iam:users:view')],
 * }
 *
 * // Multiple permissions (OR logic)
 * {
 *   path: 'admin',
 *   component: AdminComponent,
 *   canActivate: [permissionGuard(['admin:view', 'superadmin:view'])],
 * }
 * ```
 */
export function permissionGuard(
  permissions: string | string[],
  redirectTo: string = '/unauthorized'
): CanActivateFn {
  return () => {
    const permissionService = inject(PermissionService);
    const router = inject(Router);

    const permArray = Array.isArray(permissions) ? permissions : [permissions];
    const hasAccess = permissionService.hasAnyPermission(permArray);

    if (!hasAccess) {
      console.warn(
        `[PermissionGuard] Access denied. Required: ${permArray.join(', ')}`
      );
      return router.createUrlTree([redirectTo]);
    }

    return true;
  };
}
