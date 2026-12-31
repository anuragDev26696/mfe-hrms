import { Selector } from '@ngxs/store';
import { ShiftRosterState } from './shift-roster.state';
import { ShiftRosterStateModel } from './shift-roster.state-model';
import { EmployeeShiftAssignment } from 'shared-api';

export class ShiftRosterSelectors {
  @Selector([ShiftRosterState])
  static assignments(state: ShiftRosterStateModel): EmployeeShiftAssignment[] {
    return state.assignments;
  }

  @Selector([ShiftRosterState])
  static isLoading(state: ShiftRosterStateModel): boolean {
    return state.isLoading;
  }

  @Selector([ShiftRosterState])
  static error(state: ShiftRosterStateModel): string | null {
    return state.error;
  }
}
