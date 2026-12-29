import { LeaveTypeResponse } from 'shared-api';

export interface LeaveTypeStateModel {
  leaveTypes: LeaveTypeResponse[];
  selectedLeaveType: LeaveTypeResponse | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const leaveTypeStateDefaults: LeaveTypeStateModel = {
  leaveTypes: [],
  selectedLeaveType: null,
  isLoading: false,
  isSaving: false,
  error: null,
};