import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { clearShellAuthContext, getShellAuthContext } from '../auth/shell-auth-context';

/**
 * HTTP Interceptor that adds JWT Bearer token to all outgoing requests.
 * For Remote Starter microfrontend - gets token from shell auth context
 * and handles token expiration by redirecting to login with returnUrl.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Skip token for OIDC endpoints
  if (req.url.includes('/connect/token') || req.url.includes('/authorize')) {
    return next(req);
  }

  const token = getShellAuthContext().accessToken;

  // If we have a token, add it to the request
  if (token) {
    const cloned = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(cloned).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle 401 Unauthorized - token expired or invalid
        if (error.status === 401) {
          console.error('[Starter] Token expired, redirecting to login');
          clearShellAuthContext();
          
          // Redirect to shell app login with returnUrl
          window.location.href = '/login?returnUrl=' + encodeURIComponent(window.location.pathname);
        }
        
        return throwError(() => error);
      })
    );
  }

  return next(req);
};
