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
    redirectTo: 'pkb',
    pathMatch: 'full',
  },
  {
    path: 'pkb',
    loadComponent: () =>
      import('./features/pkb/components/pkb-dashboard/pkb-dashboard.component').then(
        m => m.PkbDashboardComponent,
      ),
    canActivate: [authGuard],
  },
];
