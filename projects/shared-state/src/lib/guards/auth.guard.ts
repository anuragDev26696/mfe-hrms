import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Store } from '@ngxs/store';
import { AuthSelectors } from '../auth/auth.selectors';
import { catchError, map, of, switchMap, take } from 'rxjs';
import { AuthActions } from '../auth';
import { TokenStorageService } from "shared-auth";

export const authGuard: CanActivateFn = (_route, state) => {
  const store = inject(Store);
  const router = inject(Router);
  const tokenStorage = inject(TokenStorageService);

  if (tokenStorage.hasExplicitlyLoggedOut()) {
    return router.createUrlTree(['/login'], {queryParams: { returnUrl: state.url }});
  }
  return store.dispatch(new AuthActions.InitializeSession()).pipe(
    switchMap(() => store.select(AuthSelectors.isAuthenticated).pipe(take(1))),
    map((valid) => valid ? true : router.createUrlTree(['/login'], {queryParams: {returnUrl: state.url}})),
    catchError(() => of(router.createUrlTree(['/login'], {queryParams: {returnUrl: state.url}})))
  );
};