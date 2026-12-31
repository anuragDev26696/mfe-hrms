import { Injectable, inject } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { catchError, finalize, tap, throwError } from 'rxjs';

import { EmployeeShiftAssignmentService, EmployeeShiftAssignment, APIResponse } from 'shared-api';
import { shiftRosterStateDefault, ShiftRosterStateModel } from './shift-roster.state-model';
import { ShiftRosterActions } from './shift-roster.actions';


@State<ShiftRosterStateModel>({
  name: 'shiftRoster',
  defaults: shiftRosterStateDefault,
})
@Injectable()
export class ShiftRosterState {
  private readonly service = inject(EmployeeShiftAssignmentService);

  @Action(ShiftRosterActions.Search)
  search(
    ctx: StateContext<ShiftRosterStateModel>,
    { payload }: ShiftRosterActions.Search,
  ) {
    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.service.getRoster(payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({
          assignments: response.data ?? [],
        });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => {
        ctx.patchState({ isLoading: false });
      }),
    );
  }

  @Action(ShiftRosterActions.Clear)
  clear(ctx: StateContext<ShiftRosterStateModel>) {
    ctx.setState({
      assignments: [],
      isLoading: false,
      error: null,
    });
  }

  
  private handleError(ctx: StateContext<ShiftRosterStateModel>, error: unknown) {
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