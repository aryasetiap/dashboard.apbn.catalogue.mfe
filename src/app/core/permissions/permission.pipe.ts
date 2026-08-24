import { Pipe, PipeTransform, inject } from '@angular/core';
import { PermissionService } from './permission.service';

/**
 * Pipe to check a single permission.
 *
 * @example
 * ```html
 * <button [disabled]="!('iam:users:create' | hasPermission)">Create</button>
 * <button *ngIf="'iam:users:delete' | hasPermission">Delete</button>
 * ```
 */
@Pipe({
  name: 'hasPermission',
  standalone: true,
  pure: false,
})
export class HasPermissionPipe implements PipeTransform {
  private readonly permissionService = inject(PermissionService);

  transform(permission: string): boolean {
    return this.permissionService.hasPermission(permission);
  }
}

/**
 * Pipe to check if user has ANY of the given permissions.
 *
 * @example
 * ```html
 * <button [disabled]="!(['iam:users:update', 'iam:users:delete'] | hasAnyPermission)">
 *   Manage
 * </button>
 * ```
 */
@Pipe({
  name: 'hasAnyPermission',
  standalone: true,
  pure: false,
})
export class HasAnyPermissionPipe implements PipeTransform {
  private readonly permissionService = inject(PermissionService);

  transform(permissions: string[]): boolean {
    return this.permissionService.hasAnyPermission(permissions);
  }
}
