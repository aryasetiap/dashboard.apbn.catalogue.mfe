/**
 * Partial elements for embedding individual components without routing.
 * Each partial element creates its own Angular application instance,
 * allowing multiple widgets from this remote to run on the same dashboard tab.
 *
 * Use definePartialElement() from ng-weld/runtime for standardized export.
 */
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { definePartialElement } from 'ng-weld/runtime';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { PkbDashboardComponent } from '../../features/pkb/components/pkb-dashboard/pkb-dashboard.component';

/**
 * PKB Dashboard partial element.
 * Renders the Potensi PKB (Pajak Kendaraan Bermotor) dashboard.
 * Can be embedded multiple times on a single dashboard tab.
 */
export const defineRemoteDashboardApbnCataloguePkbElement = definePartialElement({
  elementTag: 'remote-dashboard-apbn-catalogue-pkb-element',
  component: PkbDashboardComponent,
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
});
