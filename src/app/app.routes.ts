import { Routes } from '@angular/router';
import { permissionGuard } from './core/permissions/permission.guard';

/**
 * Remote routes — FLAT, not wrapped in RemoteEntryComponent.
 *
 * RemoteEntryComponent is already the custom element created by
 * defineRemoteEntryElement(). Its template contains <router-outlet>,
 * so these routes render INSIDE it. No need to load it again via routing.
 *
 * Permissions required:
 * - /potensi   → dashboard-apbn-catalogue:potensi:view
 * - /kepatuhan → dashboard-apbn-catalogue:kepatuhan:view
 */
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'potensi',
    pathMatch: 'full',
  },
  {
    path: 'kepatuhan',
    loadComponent: () =>
      import('./features/catalogue/components/kepatuhan/kepatuhan.component').then(
        m => m.KepatuhanComponent,
      ),
    canActivate: [permissionGuard('dashboard-apbn-catalogue:kepatuhan:view')],
  },
  {
    path: 'potensi',
    loadComponent: () =>
      import('./features/catalogue/components/potensi/potensi.component').then(
        m => m.PotensiComponent,
      ),
    canActivate: [permissionGuard('dashboard-apbn-catalogue:potensi:view')],
  },
];
