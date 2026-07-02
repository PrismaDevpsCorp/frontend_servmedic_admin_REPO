import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

const SESSION_KEY = 'servmedic_admin_session';

export const jwtInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);

  const isLoginRequest = request.url.includes('/api/public/auth/admin/login');
  const isAdminRequest = request.url.includes('/api/admin/');

  let requestToSend = request;

  if (!isLoginRequest) {
    const rawSession = localStorage.getItem(SESSION_KEY);

    if (rawSession) {
      try {
        const session = JSON.parse(rawSession) as {
          sessionToken?: string;
          role?: string;
        };

        if (session.sessionToken && session.role === 'ADMIN') {
          requestToSend = request.clone({
            setHeaders: {
              Authorization: `Bearer ${session.sessionToken}`
            }
          });
        } else {
          localStorage.removeItem(SESSION_KEY);
        }
      } catch {
        localStorage.removeItem(SESSION_KEY);
      }
    }
  }

  return next(requestToSend).pipe(
    catchError((error: HttpErrorResponse) => {
      if (isAdminRequest && (error.status === 401 || error.status === 403)) {
        localStorage.removeItem(SESSION_KEY);
        router.navigateByUrl('/login');
      }

      return throwError(() => error);
    })
  );
};