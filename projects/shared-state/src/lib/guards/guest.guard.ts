import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { Store } from "@ngxs/store";
import { AuthActions, AuthSelectors } from "../auth";
import { catchError, map, of, switchMap, take } from "rxjs";
import { TokenStorageService } from "shared-auth";

export const guestGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);
  const tokenStorage = inject(TokenStorageService);

  if (tokenStorage.hasExplicitlyLoggedOut()) {
    return true;
  }

  return store.dispatch(new AuthActions.InitializeSession()).pipe(
    switchMap(() => store.select(AuthSelectors.isAuthenticated).pipe(take(1))),
    map((valid) => valid ? router.createUrlTree(['/login']) : true),
    catchError(() => of(true))
  );
};