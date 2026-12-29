import { Selector } from '@ngxs/store';
import { LeavePolicyResponse } from 'shared-api';
import { LeavePolicyState } from './leave-policy.state';
import { LeavePolicyStateModel } from './leave-policy.state-model';

export class LeavePolicySelectors {
  @Selector([LeavePolicyState])
  static leavePolicies(state: LeavePolicyStateModel): LeavePolicyResponse[] {
    return state.leavePolicies || [];
  }

  @Selector([LeavePolicyState])
  static selectedLeavePolicy(state: LeavePolicyStateModel): LeavePolicyResponse | null {
    return state.selectedLeavePolicy;
  }

  @Selector([LeavePolicyState])
  static isLoading(state: LeavePolicyStateModel): boolean {
    return state.isLoading;
  }

  @Selector([LeavePolicyState])
  static isSaving(state: LeavePolicyStateModel): boolean {
    return state.isSaving;
  }

  @Selector([LeavePolicyState])
  static error(state: LeavePolicyStateModel): string | null {
    return state.error;
  }
}