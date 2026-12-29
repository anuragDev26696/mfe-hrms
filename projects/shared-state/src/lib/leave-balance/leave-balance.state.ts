import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { catchError, finalize, switchMap, tap, throwError } from 'rxjs';

import { APIResponse, LeaveBalanceService } from 'shared-api';
import { LeaveBalanceActions } from './leave-balance.actions';
import { LeaveBalanceStateModel, leaveBalanceStateDefaults } from './leave-balance.state-model';

@State<LeaveBalanceStateModel>({
  name: 'leaveBalance',
  defaults: leaveBalanceStateDefaults,
})
@Injectable()
export class LeaveBalanceState {
  private readonly leaveBalanceService: LeaveBalanceService = inject(LeaveBalanceService);

  @Action(LeaveBalanceActions.Search)
  search(
    ctx: StateContext<LeaveBalanceStateModel>,
    action: LeaveBalanceActions.Search,
  ) {
    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.leaveBalanceService.search(action.request).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          balances: response.data,
          filter: action.request,
        });
      }),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(LeaveBalanceActions.GenerateAnnualBalances)
  generateAnnualBalances(
    ctx: StateContext<LeaveBalanceStateModel>,
    action: LeaveBalanceActions.GenerateAnnualBalances,
  ) {
    ctx.patchState({
      isGenerating: true,
      generatedCount: null,
      error: null,
    });

    return this.leaveBalanceService.generateAnnualBalances(action.year).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          generatedCount: response.data ?? 0,
        });
      }),
      switchMap(() => {
        const filter = ctx.getState().filter;
        ctx.patchState({ isLoading: true });
        return this.leaveBalanceService.search(filter).pipe(
          tap(response => {
            this.ensureSuccess(response);
            ctx.patchState({
              balances: response.data,
            });
          }),
        );
      }),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => {
        ctx.patchState({
          isGenerating: false,
          isLoading: false,
        });
      }),
    );
  }

  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private handleError( ctx: StateContext<LeaveBalanceStateModel>,error: unknown) {
    const message = error instanceof Error ? error.message : 'Something went wrong.';
    ctx.patchState({ error: message });
    return throwError(() => error);
  }
}