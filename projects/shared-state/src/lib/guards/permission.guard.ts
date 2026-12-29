import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngxs/store';

import { AuthSelectors } from '../auth/auth.selectors';

export const permissionGuard: CanActivateFn = (route) => {
  const store = inject(Store);
  const router = inject(Router);

  const match = route.data['permissionMatch'] as | 'any' | 'all' | undefined;  
  const requiredPermissions = route.data['permissions'] as | string[] | undefined;

  if (!requiredPermissions?.length) return false;

  const hasPermission = store.selectSnapshot(match === 'all' ? AuthSelectors.hasAllPermissions(requiredPermissions) : AuthSelectors.hasAnyPermission(requiredPermissions));

  return hasPermission ? true : router.createUrlTree(['/unauthorized']);
};