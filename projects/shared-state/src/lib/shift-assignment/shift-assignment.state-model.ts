import { EmployeeShiftAssignment } from 'shared-api';

export interface ShiftAssignmentStateModel {
  history: EmployeeShiftAssignment[];
  historyEmployeeId: number | null;
  current: EmployeeShiftAssignment | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const shiftAssignmentStateDefault: ShiftAssignmentStateModel = {
  history: [],
  historyEmployeeId: null,
  current: null,
  isLoading: false,
  isSaving: false,
  error: null,
}