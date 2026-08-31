import { Routes } from '@angular/router';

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
    redirectTo: 'setup-guide',
    pathMatch: 'full',
  },
  {
    path: 'setup-guide',
    loadComponent: () =>
      import('./features/setup-guide/setup-guide.component').then(
        m => m.SetupGuideComponent,
      ),
  },
  {
    path: 'usage-guide',
    loadComponent: () =>
      import('./features/usage-guide-permission/usage-guide-permission.component').then(
        m => m.UsageGuidePermissionComponent,
      ),
  },
  {
    path: 'component-library-demo',
    loadComponent: () =>
      import('./features/component-library-demo/component-library-demo.component').then(
        m => m.ComponentLibraryDemoComponent,
      ),
  },
  {
    path: 'agent-guide',
    loadComponent: () =>
      import('./features/agent-guide/agent-guide.component').then(
        m => m.AgentGuideComponent,
      ),
  },
  {
    path: 'pkb',
    loadComponent: () =>
      import('./features/pkb/components/pkb-dashboard/pkb-dashboard.component').then(
        m => m.PkbDashboardComponent,
      ),
  },
];
