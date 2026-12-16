import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { getShellAuthContext } from '../auth/shell-auth-context';

/**
 * HTTP Interceptor that adds JWT Bearer token to all outgoing requests.
 * Gets token from shell auth context and propagates HTTP errors (including 401)
 * to the caller so individual widgets handle failures without forcing shell logout.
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
        if (error.status === 401) {
          console.warn(`[MFE] 401 Unauthorized for ${req.url} - skipping force logout`);
        }

        return throwError(() => error);
      })
    );
  }

  return next(req);
};
