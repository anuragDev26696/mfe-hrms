
import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { catchError, finalize, switchMap, tap, throwError } from 'rxjs';
import { LeaveActions } from './leave.actions';
import { LeaveStateModel, leaveApplicationDefaults } from './leave.state-model';
import { APIResponse, LeaveService } from 'shared-api';

@State<LeaveStateModel>({
  name: 'leaveApplication',
  defaults: leaveApplicationDefaults,
})
@Injectable()
export class LeaveState {
  private readonly service = inject(LeaveService);

  @Action(LeaveActions.Search)
  search(
    ctx: StateContext<LeaveStateModel>,
    action: LeaveActions.Search,
  ) {
    ctx.patchState({
      filter: action.request,
      isLoading: true,
      error: null,
    });

    return this.service.search(action.request).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          applications: response.data || {...ctx.getState().applications, items: [], totalRecords: 0, totalPages: 0},
        });
      }),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(LeaveActions.GetById)
  getById(
    ctx: StateContext<LeaveStateModel>,
    action: LeaveActions.GetById,
  ) {
    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.service.getById(action.id).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          selectedApplication: response.data,
        });
      }),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(LeaveActions.Create)
  create(
    ctx: StateContext<LeaveStateModel>,
    action: LeaveActions.Create,
  ) {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.service.create(action.request).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          selectedApplication: response.data,
        });
      }),
      switchMap(() =>
        ctx.dispatch(
          new LeaveActions.Search(ctx.getState().filter),
        ),
      ),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(LeaveActions.Approve)
  approve(
    ctx: StateContext<LeaveStateModel>,
    action: LeaveActions.Approve,
  ) {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.service.approve(action.id, action.request).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          selectedApplication: response.data,
        });
      }),
      switchMap(() =>
        ctx.dispatch(
          new LeaveActions.Search(ctx.getState().filter),
        ),
      ),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(LeaveActions.Reject)
  reject(
    ctx: StateContext<LeaveStateModel>,
    action: LeaveActions.Reject,
  ) {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.service.reject(action.id, action.request).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          selectedApplication: response.data,
        });
      }),
      switchMap(() =>
        ctx.dispatch(
          new LeaveActions.Search(ctx.getState().filter),
        ),
      ),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(LeaveActions.ClearSelected)
  clearSelected(ctx: StateContext<LeaveStateModel>) {
    ctx.patchState({
      selectedApplication: null,
    });
  }

  @Action(LeaveActions.ClearError)
  clearError(ctx: StateContext<LeaveStateModel>) {
    ctx.patchState({
      error: null,
    });
  }

  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private handleError(ctx: StateContext<LeaveStateModel>, error: unknown) {
    const httpError = error as {
      error?: { message?: string };
      message?: string;
    };
    const message = httpError?.error?.message || httpError?.message || 'Something went wrong.';
    ctx.patchState({ error: message });
    return throwError(() => error);
  }
}
