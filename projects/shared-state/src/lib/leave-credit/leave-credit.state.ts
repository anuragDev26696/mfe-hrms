import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext, Store } from '@ngxs/store';
import { catchError, finalize, switchMap, tap, throwError } from 'rxjs';
import { LeaveCreditService, APIResponse } from 'shared-api';
import { LeaveBalanceActions } from '../leave-balance/leave-balance.actions';
import { LeaveCreditActions } from './leave-credit.actions';
import { leaveCreditDefaults, LeaveCreditStateModel } from './leave-credit.state-model';
import { LeaveBalanceSelectors, LeaveBalanceState } from '../leave-balance';

@State<LeaveCreditStateModel>({
  name: 'leaveCredit',
  defaults: leaveCreditDefaults,
})
@Injectable()
export class LeaveCreditState {
  private readonly service = inject(LeaveCreditService);
  private readonly store = inject(Store);

  @Action(LeaveCreditActions.ProcessYearlyCredits)
  processYearlyCredits(
    ctx: StateContext<LeaveCreditStateModel>,
    action: LeaveCreditActions.ProcessYearlyCredits,
  ) {
    ctx.patchState({
      isProcessing: true,
      processedCount: null,
      error: null,
    });

    return this.service.processYearlyCredits(action.year).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          processedCount: response.data,
        });
      }),
      switchMap(() => this.fetchBalance()),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => {
        ctx.patchState({ isProcessing: false });
      }),
    );
  }

  private fetchBalance() {
    return this.store.dispatch(new LeaveBalanceActions.Search(this.store.selectSnapshot(LeaveBalanceSelectors.filter)));
  }

  @Action(LeaveCreditActions.ProcessMonthlyCredits)
  processMonthlyCredits(
    ctx: StateContext<LeaveCreditStateModel>,
    action: LeaveCreditActions.ProcessMonthlyCredits,
  ) {
    ctx.patchState({
      isProcessing: true,
      processedCount: null,
      error: null,
    });

    return this.service.processMonthlyCredits(action.year, action.month).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          processedCount: response.data,
        });
      }),
      switchMap(() => this.fetchBalance()),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => {
        ctx.patchState({ isProcessing: false });
      }),
    );
  }

  @Action(LeaveCreditActions.ClearResult)
  clearResult(ctx: StateContext<LeaveCreditStateModel>) {
    ctx.patchState({
      processedCount: null,
      error: null,
    });
  }
  
  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private handleError( ctx: StateContext<LeaveCreditStateModel>,error: unknown) {
    const message = error instanceof Error ? error.message : 'Something went wrong.';
    ctx.patchState({ error: message });
    return throwError(() => error);
  }
}