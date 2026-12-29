import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { Observable, catchError, finalize, of, tap, throwError } from 'rxjs';

import { APIResponse } from 'shared-api';
import { RoleService } from 'shared-api';
import { RoleActions } from './role.actions';
import { roleStateDefault, RoleStateModel } from './role.state-model';

@State<RoleStateModel>({
  name: 'role',
  defaults: roleStateDefault,
})
@Injectable({providedIn: 'root'})
export class RoleState {
  private readonly roleService = inject(RoleService);

  @Action(RoleActions.Load)
  load(ctx: StateContext<RoleStateModel>, action: RoleActions.Load): Observable<unknown> {
    const state = ctx.getState();

    if (state.roles !== null && !action.force) {
      return of(undefined);
    }

    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.roleService.getAll().pipe(
      tap(response => {
        this.ensureSuccess(response);

        if (!response.data) {
          throw new Error('Roles could not be retrieved.');
        }

        ctx.patchState({
          roles: response.data,
        });
      }),
      catchError(error => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({
          isLoading: false,
        });
      }),
    );
  }

  @Action(RoleActions.LoadPermissions)
  loadPermissions(ctx: StateContext<RoleStateModel>, action: RoleActions.LoadPermissions): Observable<unknown> {
    const state = ctx.getState();
    const cachedPermissions = state.permissionsByRole[action.roleId];

    ctx.patchState({
      selectedRoleId: action.roleId,
      error: null,
    });

    if (cachedPermissions !== undefined && !action.force) {
      return of(undefined);
    }

    ctx.patchState({
      loadingPermissionsRoleId: action.roleId,
    });

    return this.roleService.getPermissions(action.roleId).pipe(
      tap(response => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Role permissions could not be retrieved.');
        }

        ctx.patchState({
          permissionsByRole: {
            ...ctx.getState().permissionsByRole,
            [action.roleId]: response.data,
          },
        });
      }),
      catchError(error => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({
          loadingPermissionsRoleId: null,
        });
      }),
    );
  }

  @Action(RoleActions.AssignPermissions)
  assignPermissions(ctx: StateContext<RoleStateModel>, action: RoleActions.AssignPermissions): Observable<unknown> {
    ctx.patchState({
      savingPermissionsRoleId: action.roleId,
      error: null,
    });

    return this.roleService.assignPermissions(action.roleId, action.request).pipe(
      tap(response => {
        this.ensureSuccess(response);
        const permissionsByRole = {
          ...ctx.getState().permissionsByRole,
        };
        delete permissionsByRole[action.roleId];
        ctx.patchState({
          permissionsByRole,
        });
      }),
      catchError(error => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({
          savingPermissionsRoleId: null,
        });
      }),
    );
  }

  @Action(RoleActions.ClearSelected)
  clearSelected(ctx: StateContext<RoleStateModel>): void {
    ctx.patchState({
      selectedRoleId: null,
      error: null,
    });
  }

  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong.';
  }
}