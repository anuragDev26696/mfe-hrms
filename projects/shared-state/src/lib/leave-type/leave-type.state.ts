import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { LeaveTypeService, APIResponse } from 'shared-api';
import { catchError, finalize, map, switchMap, tap, throwError } from 'rxjs';

import { LeaveTypeActions } from './leave-type.actions';
import { LeaveTypeStateModel, leaveTypeStateDefaults } from './leave-type.state-model';

@State<LeaveTypeStateModel>({
  name: 'leaveType',
  defaults: leaveTypeStateDefaults,
})
@Injectable()
export class LeaveTypeState {
  private readonly leaveTypeService: LeaveTypeService = inject(LeaveTypeService)
  
  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong.';
  }

  private handleError(ctx: StateContext<LeaveTypeStateModel>, error: unknown) {
    ctx.patchState({ error: this.getErrorMessage(error) });
    return throwError(() => error);
  }

  @Action(LeaveTypeActions.Load)
  load(
    ctx: StateContext<LeaveTypeStateModel>,
    action: LeaveTypeActions.Load,
  ) {
    if (!action.force && ctx.getState().leaveTypes?.length) {
      return;
    }

    ctx.patchState({ isLoading: true, error: null });

    return this.leaveTypeService.getAll().pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({ leaveTypes: response.data || [] });
      }),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(LeaveTypeActions.GetById)
  getById(
    ctx: StateContext<LeaveTypeStateModel>,
    action: LeaveTypeActions.GetById,
  ) {
    ctx.patchState({ isLoading: true, error: null });

    return this.leaveTypeService.getById(action.id).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({ selectedLeaveType: response.data });
      }),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(LeaveTypeActions.Create)
  create(
    ctx: StateContext<LeaveTypeStateModel>,
    action: LeaveTypeActions.Create,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.leaveTypeService.create(action.request).pipe(
      map(response => this.ensureSuccess(response)),
      switchMap(() => ctx.dispatch(new LeaveTypeActions.Load(true))),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(LeaveTypeActions.Update)
  update(
    ctx: StateContext<LeaveTypeStateModel>,
    action: LeaveTypeActions.Update,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.leaveTypeService.update(action.id, action.request).pipe(
      map(response => this.ensureSuccess(response)),
      switchMap(() => ctx.dispatch(new LeaveTypeActions.Load(true))),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(LeaveTypeActions.Delete)
  delete(
    ctx: StateContext<LeaveTypeStateModel>,
    action: LeaveTypeActions.Delete,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.leaveTypeService.delete(action.id).pipe(
      map(response => this.ensureSuccess(response)),
      switchMap(() => ctx.dispatch(new LeaveTypeActions.Load(true))),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(LeaveTypeActions.ClearSelected)
  clearSelected(ctx: StateContext<LeaveTypeStateModel>) {
    ctx.patchState({ selectedLeaveType: null });
  }
}