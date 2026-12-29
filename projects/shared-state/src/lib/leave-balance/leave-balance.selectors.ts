import { Selector } from '@ngxs/store';
import { LeaveBalanceState } from './leave-balance.state';
import { LeaveBalanceStateModel } from './leave-balance.state-model';
import { LeaveBalanceResponse, LeaveBalanceSearchRequest, PagedData } from 'shared-api'

export class LeaveBalanceSelectors {
  @Selector([LeaveBalanceState])
  static balances(state: LeaveBalanceStateModel): PagedData<LeaveBalanceResponse> | null {
    return state.balances;
  }

  @Selector([LeaveBalanceState])
  static filter(state: LeaveBalanceStateModel): LeaveBalanceSearchRequest {
    return state.filter;
  }

  @Selector([LeaveBalanceState])
  static isLoading(state: LeaveBalanceStateModel): boolean {
    return state.isLoading;
  }

  @Selector([LeaveBalanceState])
  static isGenerating(state: LeaveBalanceStateModel): boolean {
    return state.isGenerating;
  }

  @Selector([LeaveBalanceState])
  static generatedCount(state: LeaveBalanceStateModel): number | null {
    return state.generatedCount;
  }

  @Selector([LeaveBalanceState])
  static error(state: LeaveBalanceStateModel): string | null {
    return state.error;
  }
}