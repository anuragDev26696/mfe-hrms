import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { catchError, finalize, tap, throwError } from 'rxjs';
import { APIResponse, ShiftService } from 'shared-api';
import { ShiftActions } from './shift.actions';
import { shiftStateDefault, ShiftStateModel } from './shift.state-model';

@State<ShiftStateModel>({
  name: 'shift',
  defaults: shiftStateDefault,
})
@Injectable()
export class ShiftState {
  private readonly shiftService = inject(ShiftService);

  @Action(ShiftActions.Search)
  search(
    ctx: StateContext<ShiftStateModel>,
    action: ShiftActions.Search,
  ) {
    ctx.patchState({
      isLoading: true,
      error: null,
      filter: action.payload,
    });

    return this.shiftService.search(action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({
          shifts: response.data || {...ctx.getState().shifts, items: []},
        });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(ShiftActions.GetById)
  getById(
    ctx: StateContext<ShiftStateModel>,
    action: ShiftActions.GetById,
  ) {
    ctx.patchState({
      isLoading: true,
      error: null,
      selectedShift: null,
    });

    return this.shiftService.getById(action.id).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({
          selectedShift: response.data,
        });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(ShiftActions.Create)
  create(
    ctx: StateContext<ShiftStateModel>,
    action: ShiftActions.Create,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.shiftService.create(action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({
          selectedShift: response.data,
        });
        ctx.dispatch(new ShiftActions.Search(ctx.getState().filter));
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(ShiftActions.Update)
  update(
    ctx: StateContext<ShiftStateModel>,
    action: ShiftActions.Update,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.shiftService.update(action.id, action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({
          selectedShift: response.data,
        });
        ctx.dispatch(new ShiftActions.Search(ctx.getState().filter));
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(ShiftActions.UpdateStatus)
  updateStatus(
    ctx: StateContext<ShiftStateModel>,
    action: ShiftActions.UpdateStatus,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.shiftService.updateStatus(action.id, action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({
          selectedShift: response.data,
        });

        ctx.dispatch(new ShiftActions.Search(ctx.getState().filter));
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(ShiftActions.ClearSelected)
  clearSelected(ctx: StateContext<ShiftStateModel>) {
    ctx.patchState({ selectedShift: null, error: null });
  }
  
  
  private handleError(ctx: StateContext<ShiftStateModel>, error: unknown) {
    ctx.patchState({ error: this.getErrorMessage(error) });
    return throwError(() => error);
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