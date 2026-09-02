import { CanActivateFn } from '@angular/router';
import { getShellAuthContext } from './shell-auth-context';

/**
 * Route guard that checks if user is authenticated (has valid token).
 * Redirects to shell login page if not authenticated.
 *
 * @example
 * ```typescript
 * {
 *   path: 'pkb',
 *   component: PkbDashboardComponent,
 *   canActivate: [authGuard],
 * }
 * ```
 */
export const authGuard: CanActivateFn = () => {
  const authContext = getShellAuthContext();

  if (!authContext.accessToken) {
    console.warn('[AuthGuard] No access token found, redirecting to login');
    
    // Redirect to shell login with return URL
    const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/login?returnUrl=${returnUrl}`;
    
    return false;
  }

  return true;
};
