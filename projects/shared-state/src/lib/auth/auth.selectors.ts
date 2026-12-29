import { createSelector, Selector } from '@ngxs/store';

import { AuthState } from './auth.state';
import { AuthStateModel } from './auth.state-model';
import { AuthUser } from 'shared-api';

export class AuthSelectors {
  @Selector([AuthState])
  static user(state: AuthStateModel): AuthUser|null {
    return state.user;
  }

  @Selector([AuthState])
  static permissions(state: AuthStateModel): string[] {
    return state.permissions;
  }

  @Selector([AuthState])
  static isAuthenticated(state: AuthStateModel): boolean {
    return state.isAuthenticated;
  }

  @Selector([AuthState])
  static isLoading(state: AuthStateModel): boolean {
    return state.isLoading;
  }

  @Selector([AuthState])
  static isInitialized(state: AuthStateModel): boolean {
    return state.isInitialized;
  }

  @Selector([AuthState])
  static error(state: AuthStateModel): string | null {
    return state.error;
  }

  @Selector([AuthState])
  static resetToken(state: AuthStateModel): string | null {
    return state.resetToken;
  }

  @Selector([AuthState])
  static resetTokenExpiresAt(state: AuthStateModel): string | null {
    return state.resetTokenExpiresAt;
  }

  // @Selector([AuthState])
  // static hasAnyPermission(state: AuthStateModel): (permissions: string[]) => boolean {
  //   return (permissions: string[]): boolean => permissions.some((permission) => state.permissions.includes(permission));
  // }
  static hasPermission(permission: string): (state: AuthStateModel) => boolean {
    return createSelector([AuthState], (state: AuthStateModel): boolean => state.permissions?.includes(permission));
  }

  static hasAnyPermission(permissions: string[]): (state: AuthStateModel) => boolean {
    return createSelector([AuthState], (state: AuthStateModel): boolean => permissions.some((permission) => state.permissions?.includes(permission)));
  }

  static hasAllPermissions(permissions: string[]): (state: AuthStateModel)  => boolean {
    return createSelector([AuthState], (state: AuthStateModel): boolean => permissions.every((permission) => state.permissions?.includes(permission)));
  }

  @Selector([AuthState])
  static roles(state: AuthStateModel): string[] {
    return state.user?.roles.map((role) => role.name) ?? [];
  }

  static hasRole(role: string): (state: AuthStateModel) => boolean {
    return createSelector([AuthState], (state: AuthStateModel): boolean => state.user?.roles.some((userRole) => userRole.name === role) ?? false);
  }

  static hasAnyRole(roles: string[]): (state: AuthStateModel) => boolean {
    return createSelector([AuthState], (state: AuthStateModel): boolean => roles.some((role) => state.user?.roles.some((userRole) => userRole.name === role)));
  }

  static hasAllRoles(roles: string[]): (state: AuthStateModel) => boolean {
    return createSelector([AuthState], (state: AuthStateModel): boolean => roles.every((role) => state.user?.roles.some((userRole) => userRole.name === role)));
  }

  @Selector([AuthState])
  static sessions(state: AuthStateModel) {
    return state.sessions;
  }

  @Selector([AuthState])
  static sessionsFilter(state: AuthStateModel) {
    return state.sessionsFilter;
  }

  @Selector([AuthState])
  static isSessionsLoading(state: AuthStateModel): boolean {
    return state.isSessionsLoading;
  }

  @Selector([AuthState])
  static sessionsError(state: AuthStateModel): string | null {
    return state.sessionsError;
  }

  @Selector([AuthState])
  static revokingSessionId(state: AuthStateModel): string | null {
    return state.revokingSessionId;
  }
}