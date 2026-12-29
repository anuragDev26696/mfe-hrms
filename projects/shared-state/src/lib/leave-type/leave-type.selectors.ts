import { Selector } from '@ngxs/store';
import { LeaveTypeResponse } from 'shared-api';
import { LeaveTypeState } from './leave-type.state';
import { LeaveTypeStateModel } from './leave-type.state-model';

export class LeaveTypeSelectors {
  @Selector([LeaveTypeState])
  static leaveTypes(state: LeaveTypeStateModel): LeaveTypeResponse[] | null {
    return state.leaveTypes;
  }

  @Selector([LeaveTypeState])
  static selectedLeaveType(state: LeaveTypeStateModel): LeaveTypeResponse | null {
    return state.selectedLeaveType;
  }

  @Selector([LeaveTypeState])
  static isLoading(state: LeaveTypeStateModel): boolean {
    return state.isLoading;
  }

  @Selector([LeaveTypeState])
  static isSaving(state: LeaveTypeStateModel): boolean {
    return state.isSaving;
  }

  @Selector([LeaveTypeState])
  static error(state: LeaveTypeStateModel): string | null {
    return state.error;
  }
}