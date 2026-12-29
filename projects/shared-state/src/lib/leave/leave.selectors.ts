import { Selector } from '@ngxs/store';
import { LeaveState } from './leave.state';
import { LeaveStateModel } from './leave.state-model';
import { LeaveFilter, LeaveRequestResponse, PagedData } from 'shared-api';

export class LeaveSelectors {
  @Selector([LeaveState])
  static applications(state: LeaveStateModel): PagedData<LeaveRequestResponse> {
    return state.applications;
  }

  @Selector([LeaveState])
  static selectedApplication(state: LeaveStateModel): LeaveRequestResponse | null {
    return state.selectedApplication;
  }

  @Selector([LeaveState])
  static filter(state: LeaveStateModel): LeaveFilter {
    return state.filter;
  }

  @Selector([LeaveState])
  static isLoading(state: LeaveStateModel): boolean {
    return state.isLoading;
  }

  @Selector([LeaveState])
  static isSaving(state: LeaveStateModel): boolean {
    return state.isSaving;
  }

  @Selector([LeaveState])
  static error(state: LeaveStateModel): string | null {
    return state.error;
  }
}
