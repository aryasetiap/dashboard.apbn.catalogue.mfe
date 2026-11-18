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
 * - /potensi-pkb   → dashboard-apbn-catalogue:potensi:view
 * - /kepatuhan-pkb → dashboard-apbn-catalogue:kepatuhan:view
 */
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'potensi-pkb',
    pathMatch: 'full',
  },
  {
    path: 'potensi-pkb',
    loadComponent: () =>
      import('./features/paging/dashboard-djpk/potensi-pkb/potensi.component').then(
        m => m.PotensiComponent,
      ),
    // canActivate: [permissionGuard('dashboard-apbn-catalogue:potensi:view')],
  },
  {
    path: 'kepatuhan-pkb',
    loadComponent: () =>
      import('./features/paging/dashboard-djpk/kepatuhan-pkb/kepatuhan.component').then(
        m => m.KepatuhanComponent,
      ),
    // canActivate: [permissionGuard('dashboard-apbn-catalogue:kepatuhan:view')],
  },
];
