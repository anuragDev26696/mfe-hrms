import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthSelectors } from '../auth/auth.selectors';

export const roleGuard: CanActivateFn = (route) => {
  const store = inject(Store);
  const router = inject(Router);

  const allowedRoles = route.data['roles'] as | string[] | undefined;
  if (!allowedRoles?.length) return false;

  const match = route.data['roleMatch'] as | 'any' | 'all' | undefined;
  const hasRole = store.selectSnapshot(match === 'all' ? AuthSelectors.hasAllRoles(allowedRoles) : AuthSelectors.hasAnyRole(allowedRoles));

  return hasRole ? true : router.createUrlTree(['/unauthorized']);
};