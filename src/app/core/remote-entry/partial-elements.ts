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
import { KepatuhanComponent } from '../../features/catalogue/components/kepatuhan/kepatuhan.component';
import { PotensiComponent } from '../../features/catalogue/components/potensi/potensi.component';

/**
 * Kepatuhan Dashboard partial element.
 * Renders the Tingkat Kepatuhan PKB dashboard.
 */
export const defineRemoteDashboardCatalogueKepatuhanElement = definePartialElement({
  elementTag: 'remote-dashboard-catalogue-kepatuhan-element',
  component: KepatuhanComponent,
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
});

/**
 * Potensi Dashboard partial element.
 * Renders the Potensi PKB dashboard.
 */
export const defineRemoteDashboardCataloguePotensiElement = definePartialElement({
  elementTag: 'remote-dashboard-catalogue-potensi-element',
  component: PotensiComponent,
  providers: [provideHttpClient(withInterceptors([authInterceptor]))],
});
