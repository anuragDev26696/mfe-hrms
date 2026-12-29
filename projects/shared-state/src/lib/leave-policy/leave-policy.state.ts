import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { APIResponse, LeavePolicyService } from 'shared-api';
import { catchError, finalize, switchMap, tap, throwError } from 'rxjs';

import { LeavePolicyActions } from './leave-policy.actions';
import { LeavePolicyStateModel, leavePolicyStateDefaults } from './leave-policy.state-model';

@State<LeavePolicyStateModel>({
  name: 'leavePolicy',
  defaults: leavePolicyStateDefaults,
})
@Injectable()
export class LeavePolicyState {
  private readonly leavePolicyService: LeavePolicyService = inject(LeavePolicyService);

  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong.';
  }

  private handleError(ctx: StateContext<LeavePolicyStateModel>, error: unknown) {
    ctx.patchState({ error: this.getErrorMessage(error) });
    return throwError(() => error);
  }

  @Action(LeavePolicyActions.Load)
  load(ctx: StateContext<LeavePolicyStateModel>, action: LeavePolicyActions.Load) {
    if (!action.force && ctx.getState().leavePolicies?.length > 0) {
      return;
    }

    ctx.patchState({ isLoading: true, error: null });

    return this.leavePolicyService.getAll().pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({ leavePolicies: response.data || [] });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(LeavePolicyActions.GetById)
  getById(ctx: StateContext<LeavePolicyStateModel>, action: LeavePolicyActions.GetById) {
    const policy = ctx.getState().leavePolicies?.find((item) => item.id === action.id);

    if (policy) {
      ctx.patchState({ selectedLeavePolicy: policy, error: null });
      return;
    }

    ctx.patchState({
      selectedLeavePolicy: null,
      error: null,
    });

    return ctx.dispatch(new LeavePolicyActions.Load()).pipe(
      tap(() => {
        const loadedPolicy = ctx.getState().leavePolicies?.find((item) => item.id === action.id);
        if (!loadedPolicy) {
          throw new Error('Leave policy not found.');
        }
        ctx.patchState({ selectedLeavePolicy: loadedPolicy });
      }),
      catchError((error) => this.handleError(ctx, error)),
    );
  }

  @Action(LeavePolicyActions.Create)
  create(ctx: StateContext<LeavePolicyStateModel>, action: LeavePolicyActions.Create) {
    ctx.patchState({ isSaving: true, error: null });

    return this.leavePolicyService.create(action.request).pipe(
      tap((response) => this.ensureSuccess(response)),
      switchMap(() => ctx.dispatch(new LeavePolicyActions.Load(true))),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(LeavePolicyActions.Update)
  update(ctx: StateContext<LeavePolicyStateModel>, action: LeavePolicyActions.Update) {
    ctx.patchState({ isSaving: true, error: null });

    return this.leavePolicyService.update(action.id, action.request).pipe(
      tap((response) => this.ensureSuccess(response)),
      switchMap(() => ctx.dispatch(new LeavePolicyActions.Load(true))),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(LeavePolicyActions.Delete)
  delete(ctx: StateContext<LeavePolicyStateModel>, action: LeavePolicyActions.Delete) {
    ctx.patchState({ isSaving: true, error: null });

    return this.leavePolicyService.delete(action.id).pipe(
      tap((response) => this.ensureSuccess(response)),
      switchMap(() => ctx.dispatch(new LeavePolicyActions.Load(true))),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(LeavePolicyActions.ClearSelected)
  clearSelected(ctx: StateContext<LeavePolicyStateModel>): void {
    ctx.patchState({ selectedLeavePolicy: null });
  }
}