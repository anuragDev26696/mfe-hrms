import { Selector } from '@ngxs/store';
import { ShiftAssignmentState } from './shift-assignment.state';
import { ShiftAssignmentStateModel } from './shift-assignment.state-model';
import { EmployeeShiftAssignment } from 'shared-api';

export class ShiftAssignmentSelectors {
  @Selector([ShiftAssignmentState])
  static history(state: ShiftAssignmentStateModel): EmployeeShiftAssignment[] {
    return state.history;
  }

  @Selector([ShiftAssignmentState])
  static historyEmployeeId(state: ShiftAssignmentStateModel): number | null {
    return state.historyEmployeeId;
  }

  @Selector([ShiftAssignmentState])
  static current(state: ShiftAssignmentStateModel): EmployeeShiftAssignment | null {
    return state.current;
  }

  @Selector([ShiftAssignmentState])
  static isLoading(state: ShiftAssignmentStateModel): boolean {
    return state.isLoading;
  }

  @Selector([ShiftAssignmentState])
  static isSaving(state: ShiftAssignmentStateModel): boolean {
    return state.isSaving;
  }

  @Selector([ShiftAssignmentState])
  static error(state: ShiftAssignmentStateModel): string | null {
    return state.error;
  }
}
