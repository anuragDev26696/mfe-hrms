import { inject } from '@angular/core';

import { HttpBackend, HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, finalize, map, Observable, shareReplay, switchMap, throwError } from 'rxjs';

import { API_BASE_URL } from '../tokens/api-base-url.token';
import { TokenStorageService } from '../services/auth/token-storage.service';
import { APIResponse } from 'shared-api';
import { ToasterService } from 'shared-ui';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthActions } from 'shared-state';

interface RefreshResponse {
  accessToken: string;
}

let refreshInFlight$: Observable<string> | null = null;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStorageService);
  const toaster = inject(ToasterService);
  const store = inject(Store);
  const router = inject(Router);
  const apiBaseUrl = inject(API_BASE_URL).replace(/\/+$/, '');

  const rawHttp = new HttpClient(inject(HttpBackend));
  const isAbsoluteUrl = /^https?:\/\//i.test(req.url);
  const requestUrl = isAbsoluteUrl ? req.url : `${apiBaseUrl}/${req.url.replace(/^\/+/, '')}`;

  const apiUrl = new URL(apiBaseUrl);
  const parsedRequestUrl = new URL(requestUrl);
  const isApiRequest = parsedRequestUrl.origin === apiUrl.origin;

  const isAuthEndpoint = [
    '/auth/login',
    '/auth/refresh',
    '/auth/logout',
    '/auth/forgot-password',
    '/auth/reset-password',
  ].some((path) => parsedRequestUrl.pathname.endsWith(path));

  const accessToken = tokenStorage.getAccessToken();
  let authReq = req.clone({
    url: requestUrl,
    ...(isApiRequest ? { withCredentials: true } : {}),
  });

  if (accessToken && isApiRequest && !isAuthEndpoint) {
    authReq = authReq.clone({
      setHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || !isApiRequest || isAuthEndpoint) {
        if(error instanceof HttpErrorResponse){
          toaster.error(thisErrorMessage(error));
        }
        return throwError(() => error);
      }
      if(error.status !== 401){
        toaster.error(thisErrorMessage(error));
      }
      if (error.status === 401) {
        if (!refreshInFlight$) {
          const deviceName = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';
          refreshInFlight$ = rawHttp.post<APIResponse<RefreshResponse>>(
              `${apiBaseUrl}/auth/refresh`,
              { deviceName },
              { withCredentials: true }
            )
            .pipe(
              map((response) => {
                if (!response.isSuccess || !response.data?.accessToken) {
                  throw new Error('Unable to refresh access token.');
                }
                return response.data.accessToken;
              }),
              finalize(() => {
                refreshInFlight$ = null;
              }),
              shareReplay({
                bufferSize: 1,
                refCount: false,
              })
            );
        }
        return refreshInFlight$.pipe(
          switchMap((newToken) => {
            tokenStorage.setAccessToken(newToken);
            const retryRequest = authReq.clone({
              setHeaders: {
                Authorization: `Bearer ${newToken}`,
              },
            });
            return next(retryRequest);
          }),
          catchError((refreshError: unknown) => {
            tokenStorage.clearAccessToken();
            store.dispatch(new AuthActions.SessionExpired()).subscribe({
              complete: () => {
                void router.navigate(['/login']);
              },
            });
            toaster.error('Your session has expired. Please login again.');
            return throwError(() => refreshError);
          })
        );
      }
      return throwError(() => error);
    })
  );
};

function thisErrorMessage(error: HttpErrorResponse): string {
  const response = error.error;

  if (response?.message) {
    if (Array.isArray(response.message)) {
      return response.message.filter(Boolean).join('\n');
    }

    if (typeof response.message === 'string') {
      return response.message;
    }
  }

  if (response?.errors && typeof response.errors === 'object') {
    const validationMessages = Object.values(response.errors as Record<string, string[]>).flat();
    if (validationMessages.length) {
      return validationMessages.join('\n');
    }
  }

  switch (error.status) {
    case 0:
      return 'Unable to connect to the server. Please check your internet connection.';

    case 400:
      return 'Invalid request. Please check your input.';

    case 403:
      return 'You do not have permission to perform this action.';

    case 404:
      return 'The requested resource was not found.';

    case 408:
      return 'The request timed out. Please try again.';

    case 429:
      return 'Too many requests. Please try again later.';

    case 500:
      return 'Internal server error. Please try again later.';

    case 502:
    case 503:
    case 504:
      return 'The server is temporarily unavailable. Please try again later.';

    default:
      return error.message || 'Something went wrong. Please try again.';
  }
}
