import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HasPermissionDirective } from "../../core/permissions";
import { KeuAlertComponent, KeuChipComponent, KeuDividerComponent, KeuButtonComponent } from '@danarakca/keu-ui';

@Component({
  selector: 'app-usage-guide-permission',
  standalone: true,
  imports: [CommonModule, HasPermissionDirective, KeuAlertComponent, KeuChipComponent, KeuDividerComponent, KeuButtonComponent],
  templateUrl: './usage-guide-permission.component.html',
  styleUrls: ['./usage-guide-permission.component.scss']
})
export class UsageGuidePermissionComponent {

  // Code snippets for template binding
  usageImportCode = `import {
  PermissionService,
  HasPermissionDirective,
  HasAnyPermissionDirective,
  HasPermissionPipe,
  HasAnyPermissionPipe,
  permissionGuard,
} from '../core/permissions';`;

  usageServiceCode = `@Component({ ... })
export class MyComponent {
  private readonly permissions = inject(PermissionService);

  // Check single permission
  canCreate = this.permissions.hasPermission('moduley:items:create');

  // Check any permission (OR)
  canManage = this.permissions.hasAnyPermission([
    'moduley:items:update',
    'moduley:items:delete',
  ]);

  // Check all permissions (AND)
  isAdmin = this.permissions.hasAllPermissions([
    'moduley:admin:view',
    'moduley:admin:manage',
  ]);

  // Reactive: get permissions signal
  allPerms = this.permissions.permissions; // Signal<Set<string>>

  // Programmatic load (e.g., after login)
  onLogin(perms: string[]): void {
    this.permissions.loadPermissions(perms);
  }

  // Clear on logout
  onLogout(): void {
    this.permissions.flushPermissions();
  }
}`;

  usageDirectiveSingleCode = `<!-- Show button only if user has permission -->
<keu-button *hasPermission="'moduley:items:create'" variant="primary">
  + Create Item
</keu-button>

<!-- With else template for fallback UI -->
<div *hasPermission="'moduley:items:edit'; else readOnly">
  <keu-input [(ngModel)]="itemName" label="Item Name"></keu-input>
</div>
<ng-template #readOnly>
  <span>{{ itemName }}</span>
</ng-template>`;

  usageDirectiveAnyCode = `<!-- Show if user has ANY of these permissions (OR logic) -->
<div *hasAnyPermission="['moduley:items:update', 'moduley:items:delete']">
  <keu-button variant="primary-outline" size="sm">Edit</keu-button>
  <keu-button variant="danger" size="sm">Delete</keu-button>
</div>

<!-- With else template -->
<div class="card" *hasAnyPermission="['moduley:admin:view', 'moduley:superadmin:view']; else noAdmin">
  <h3>Admin Panel</h3>
</div>
<ng-template #noAdmin>
  <keu-alert variant="danger">Access Denied (403) — No Admin Access</keu-alert>
</ng-template>`;

  usagePipeCode = `<!-- Disable button if no permission (using pipe) -->
<button [disabled]="!('moduley:items:create' | hasPermission)">
  Create Item
</button>

<!-- Use with *ngIf -->
<button *ngIf="'moduley:items:delete' | hasPermission"
  class="btn btn-danger">
  Delete
</button>

<!-- hasAnyPermission pipe (OR logic) -->
<div *ngIf="['moduley:items:update', 'moduley:items:delete'] | hasAnyPermission">
  <p>You can manage items</p>
</div>`;

  usageGuardCode = `import { permissionGuard } from '../core/permissions';

export const routes: Routes = [
  // Single permission
  {
    path: 'items/create',
    component: CreateItemComponent,
    canActivate: [permissionGuard('moduley:items:create')],
  },

  // Multiple permissions (OR — any one is sufficient)
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [permissionGuard(['moduley:admin:view', 'moduley:superadmin:view'])],
  },

  // Custom redirect on denied
  {
    path: 'settings',
    component: SettingsComponent,
    canActivate: [permissionGuard('moduley:settings:view', '/access-denied')],
  },
];`;

  usageComponentImportCode = `@Component({
  selector: 'app-my-feature',
  standalone: true,
  imports: [
    CommonModule,
    // keu-ui components
    KeuButtonComponent,
    // Import permission directives & pipes
    HasPermissionDirective,
    HasAnyPermissionDirective,
    HasPermissionPipe,
    HasAnyPermissionPipe,
  ],
  template: \`
    <keu-button *hasPermission="'moduley:items:create'" variant="primary">
      Create
    </keu-button>
  \`,
})
export class MyFeatureComponent { }`;

  usageStorageCode = `// Permission data is stored in shell runtime memory as:
// window.__shellAuthContext = {
//   accessToken: '...',
//   permissions: ["moduley:items:view", "moduley:items:create", ...],
//   roles: [...],
//   isSuperAdmin: false
// }

// The shell then broadcasts 'shell:permissions-loaded'.
// Remote PermissionService auto-loads from shell auth context on init.

// Flow:
// 1. User logs in → Shell fetches /api/Menu/tree
// 2. Shell extracts grantedPermissions from menu tree
// 3. Shell writes window.__shellAuthContext
// 4. Shell dispatches 'shell:permissions-loaded'
// 5. Directives/pipes/guards reactively update UI`;

  permissionFiles = [
    { file: 'permission.service.ts', description: 'Core service — check, load, flush permissions', usage: 'inject(PermissionService)' },
    { file: 'has-permission.directive.ts', description: 'Structural directive — single permission check', usage: '*hasPermission="\'perm\'"' },
    { file: 'has-any-permission.directive.ts', description: 'Structural directive — OR logic for multiple perms', usage: '*hasAnyPermission="[...]"' },
    { file: 'permission.pipe.ts', description: 'Pipes for template binding', usage: '\'perm\' | hasPermission' },
    { file: 'permission.guard.ts', description: 'Route guard factory function', usage: 'permissionGuard(\'perm\')' },
    { file: 'index.ts', description: 'Barrel export for clean imports', usage: 'import { ... } from \'../core/permissions\'' },
  ];

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
