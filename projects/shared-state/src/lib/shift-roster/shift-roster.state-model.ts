import { EmployeeShiftAssignment } from 'shared-api';

export interface ShiftRosterStateModel {
  assignments: EmployeeShiftAssignment[];
  isLoading: boolean;
  error: string | null;
}

export const shiftRosterStateDefault: ShiftRosterStateModel = {
  assignments: [],
  isLoading: false,
  error: null,
}