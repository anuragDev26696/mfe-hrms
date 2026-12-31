import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { catchError, finalize, tap, throwError } from 'rxjs';
import { EmployeeShiftAssignmentService, APIResponse } from 'shared-api';
import { ShiftAssignmentActions } from './shift-assignment.actions';
import { shiftAssignmentStateDefault, ShiftAssignmentStateModel } from './shift-assignment.state-model';

@State<ShiftAssignmentStateModel>({
  name: 'employeeShiftAssignment',
  defaults: shiftAssignmentStateDefault,
})
@Injectable()
export class ShiftAssignmentState {
  private readonly assignmentService = inject(EmployeeShiftAssignmentService);

  @Action(ShiftAssignmentActions.Assign)
  assign(
    ctx: StateContext<ShiftAssignmentStateModel>,
    action: ShiftAssignmentActions.Assign,
  ) {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.assignmentService.assign(action.request).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          ctx.patchState({
            error: this.getErrorMessage(response.message),
          });
          return;
        }

        const state = ctx.getState();

        // Update history only when it belongs to the assigned employee.
        if (state.historyEmployeeId === action.request.employeeId) {
          ctx.patchState({
            history: [
              response.data,
              ...state.history.filter((item) => item.id !== response.data?.id),
            ].sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom)),
          });
        }
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => {
        ctx.patchState({ isSaving: false });
      }),
    );
  }

  @Action(ShiftAssignmentActions.GetHistory)
  getHistory(
    ctx: StateContext<ShiftAssignmentStateModel>,
    action: ShiftAssignmentActions.GetHistory,
  ) {
    ctx.patchState({
      isLoading: true,
      error: null,
      historyEmployeeId: action.employeeId,
    });

    return this.assignmentService.getHistory(action.employeeId).pipe(
      tap((response) => {
        if (response.isSuccess) {
          ctx.patchState({
            history: response.data ?? [],
          });
        } else {
          ctx.patchState({
            history: [],
            error: this.getErrorMessage(response.message),
          });
        }
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => {
        ctx.patchState({ isLoading: false });
      }),
    );
  }

  @Action(ShiftAssignmentActions.GetCurrent)
  getCurrent(
    ctx: StateContext<ShiftAssignmentStateModel>,
    action: ShiftAssignmentActions.GetCurrent,
  ) {
    ctx.patchState({
      isLoading: true,
      error: null,
      current: null,
    });

    return this.assignmentService.getCurrent(action.employeeId, action.date).pipe(
      tap((response) => {
        ctx.patchState({
          current: response.isSuccess ? response.data ?? null : null,
          error: response.isSuccess ? null : this.getErrorMessage(response.message),
        });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => {
        ctx.patchState({ isLoading: false });
      }),
    );
  }

  @Action(ShiftAssignmentActions.Clear)
  clear(ctx: StateContext<ShiftAssignmentStateModel>) {
    ctx.setState({
      history: [],
      historyEmployeeId: null,
      current: null,
      isLoading: false,
      isSaving: false,
      error: null,
    });
  }
  
  private handleError(ctx: StateContext<ShiftAssignmentStateModel>, error: unknown) {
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
