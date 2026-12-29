import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';

import { AuthStateModel, authStateDefaults } from './auth.state-model';
import { AuthService, TokenStorageService } from 'shared-auth';
import { APIResponse } from 'shared-api';
import { AuthActions } from './auth.actions';
import { catchError, defer, finalize, Observable, of, shareReplay, switchMap, tap, throwError } from 'rxjs';

@State<AuthStateModel>({
  name: 'auth',
  defaults: authStateDefaults,
})
@Injectable()
export class AuthState {
  private readonly authService = inject(AuthService);
  private readonly tokenStorage = inject(TokenStorageService);

  private initialization$: Observable<unknown> | null = null;

  @Action(AuthActions.InitializeSession)
  initializeSession(ctx: StateContext<AuthStateModel>) {
    if (ctx.getState().isInitialized) return of(null);
    if (this.initialization$) return this.initialization$;

    ctx.patchState({
      isLoading: true,
      error: null,
    });
    const initialization$ = defer(() => ctx.dispatch(new AuthActions.RefreshToken())).pipe(
      switchMap(() => {
        if (!ctx.getState().isAuthenticated) {
          return of(null);
        }
        return ctx.dispatch(new AuthActions.LoadMe()).pipe(
          switchMap(() => ctx.dispatch(new AuthActions.LoadPermissions()))
        );
      }),
      tap(() => {
        ctx.patchState({
          isInitialized: true,
          isLoading: false,
          error: null,
        });
      }),
      catchError((error: unknown) => {
        this.tokenStorage.clearAccessToken();

        ctx.setState({
          ...authStateDefaults,
          isInitialized: true,
          error: this.getErrorMessage(error),
        });

        return of(null);
      }),
      finalize(() => {
        this.initialization$ = null;
      }),
      shareReplay({
        bufferSize: 1,
        refCount: false,
      })
    );
    this.initialization$ = initialization$;
    return initialization$;
  }

  @Action(AuthActions.Login)
  login(ctx: StateContext<AuthStateModel>, { payload }: AuthActions.Login) {
    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.authService.login(payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Login response data is missing.');
        }

        this.tokenStorage.setAccessToken(response.data.accessToken);
        this.tokenStorage.clearLogoutMarker();

        ctx.patchState({
          user: response.data.user,
          isAuthenticated: true,
          isLoading: false,
        });
      }),
      switchMap(() => ctx.dispatch(new AuthActions.LoadMe())),
      switchMap(() => ctx.dispatch(new AuthActions.LoadPermissions())),
      tap(() => {
        ctx.patchState({
          isInitialized: true,
          isLoading: false,
          error: null,
        });
      }),
      catchError((error: unknown) => {
        this.handleError(ctx, error);
        return throwError(() => error);
      })
    );
  }

  @Action(AuthActions.LoadMe)
  loadMe(ctx: StateContext<AuthStateModel>) {
    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.authService.me().pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('User profile data is missing.');
        }

        ctx.patchState({
          user: response.data,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      }),
      catchError((error: unknown) => {
        this.handleError(ctx, error);
        return throwError(() => error);
      })
    );
  }

  @Action(AuthActions.LoadPermissions)
  loadPermissions(ctx: StateContext<AuthStateModel>) {
    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.authService.fetchPermissions().pipe(
      tap((response) => {
        this.ensureSuccess(response);

        ctx.patchState({
          permissions: response.data ?? [],
          isLoading: false,
          error: null,
        });
      }),
      catchError((error: unknown) => {
        this.handleError(ctx, error);
        return throwError(() => error);
      })
    );
  }

  @Action(AuthActions.RefreshToken, {cancelUncompleted: true})
  refreshToken(ctx: StateContext<AuthStateModel>) {
    const deviceName = this.getDeviceName();

    return this.authService.refresh(deviceName).pipe(
      tap((response) => {
        this.ensureSuccess(response);

        const data = response.data as {accessToken: string} | null;

        if (!data?.accessToken) {
          throw new Error('Access token is missing.');
        }

        this.tokenStorage.setAccessToken(data.accessToken);

        ctx.patchState({
          isAuthenticated: true,
          error: null,
        });
      }),
      catchError((error: unknown) => {
        this.tokenStorage.clearAccessToken();

        ctx.patchState({
          user: null,
          permissions: [],
          isAuthenticated: false,
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      })
    );
  }

  @Action(AuthActions.Logout)
  logout(ctx: StateContext<AuthStateModel>) {
    return this.authService.logout(this.getDeviceName()).pipe(
      tap((response) => {
        this.ensureSuccess(response);
      }),
      catchError((error: unknown) => {
        return throwError(() => error);
      }),
      finalize(() => {
        this.tokenStorage.clearAccessToken();
        this.tokenStorage.markLoggedOut();
        ctx.setState({...authStateDefaults, isInitialized: true});
      })
    );
  }

  @Action(AuthActions.ForgotPassword)
  forgotPassword(ctx: StateContext<AuthStateModel>, { email }: AuthActions.ForgotPassword) {
    ctx.patchState({
      isLoading: true,
      error: null,
      resetToken: null,
      resetTokenExpiresAt: null,
    });

    return this.authService.forgotPassword(email).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({
          resetToken: response.data?.token,
          resetTokenExpiresAt: response.data?.expiresAt,
        });
      }),
      catchError((error: unknown) => {
        this.handleError(ctx, error);
        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({ isLoading: false });
      })
    );
  }

  @Action(AuthActions.ResetPassword)
  resetPassword(ctx: StateContext<AuthStateModel>, { token, newPassword }: AuthActions.ResetPassword) {
    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.authService.resetPassword(token, newPassword).pipe(
        tap((response) => {
          this.ensureSuccess(response);
          ctx.patchState({
            resetToken: null,
            resetTokenExpiresAt: null,
          });
        }),
        catchError((error: unknown) => {
          this.handleError(ctx, error);
          return throwError(() => error);
        }),
        finalize(() => {
          ctx.patchState({ isLoading: false });
        })
      );
  }

  @Action(AuthActions.ChangePassword)
  changePassword(ctx: StateContext<AuthStateModel>, { currentPassword, newPassword }: AuthActions.ChangePassword) {
    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.authService.changePassword(currentPassword, newPassword).pipe(
      tap((response) => {
        this.ensureSuccess(response);
      }),
      catchError((error: unknown) => {
        this.handleError(ctx, error);
        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({ isLoading: false });
      })
    );
  }

  @Action(AuthActions.FetchSessions)
  fetchSessions(ctx: StateContext<AuthStateModel>, { filter }: AuthActions.FetchSessions) {
    ctx.patchState({
      isSessionsLoading: true,
      sessionsError: null,
      sessionsFilter: filter,
    });

    return this.authService.fetchSessions(filter).pipe(
      tap((response) => {
        this.ensureSuccess(response);

        ctx.patchState({
          sessions: response.data,
          isSessionsLoading: false,
          sessionsError: null,
        });
      }),
      catchError((error: unknown) => {
        ctx.patchState({
          isSessionsLoading: false,
          sessionsError: this.getErrorMessage(error),
        });

        return throwError(() => error);
      })
    );
  }

  @Action(AuthActions.RevokeSession)
  revokeSession(ctx: StateContext<AuthStateModel>, { sessionId }: AuthActions.RevokeSession) {
    ctx.patchState({
      revokingSessionId: sessionId,
      sessionsError: null,
    });

    return this.authService.revokeSessions(sessionId).pipe(
      tap((response) => this.ensureSuccess(response)),
      switchMap(() => {
        const filter = ctx.getState().sessionsFilter ?? {};
        return ctx.dispatch(new AuthActions.FetchSessions(filter));
      }),
      catchError((error: unknown) => {
        ctx.patchState({
          sessionsError: this.getErrorMessage(error),
        });
        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({
          revokingSessionId: null,
        });
      })
    );
  }

  @Action(AuthActions.ClearSessions)
  clearSessions(ctx: StateContext<AuthStateModel>) {
    ctx.patchState({
      sessions: null,
      sessionsFilter: {pageNumber: 1, pageSize: 10},
      isSessionsLoading: false,
      sessionsError: null,
      revokingSessionId: null,
    });
  }

  @Action(AuthActions.SessionExpired)
  sessionExpired(ctx: StateContext<AuthStateModel>): void {
    this.tokenStorage.clearAccessToken();
    this.tokenStorage.markLoggedOut();
    ctx.setState({
      ...authStateDefaults,
      isInitialized: true,
    });
  }

  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private handleError(ctx: StateContext<AuthStateModel>, error: unknown): void {
    ctx.patchState({
      isLoading: false,
      error: this.getErrorMessage(error),
    });
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong.';
  }

  private getDeviceName(): string {
    return typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';
  }
}