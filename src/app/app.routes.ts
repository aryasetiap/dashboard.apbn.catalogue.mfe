import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

/**
 * Remote routes — FLAT, not wrapped in RemoteEntryComponent.
 *
 * RemoteEntryComponent is already the custom element created by
 * defineRemoteEntryElement(). Its template contains <router-outlet>,
 * so these routes render INSIDE it. No need to load it again via routing.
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
    canActivate: [authGuard],
  },
  {
    path: 'potensi',
    loadComponent: () =>
      import('./features/catalogue/components/potensi/potensi.component').then(
        m => m.PotensiComponent,
      ),
    canActivate: [authGuard],
  },
];
