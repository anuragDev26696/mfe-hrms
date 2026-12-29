import { LeavePolicyResponse } from 'shared-api';

export interface LeavePolicyStateModel {
  leavePolicies: LeavePolicyResponse[];
  selectedLeavePolicy: LeavePolicyResponse | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const leavePolicyStateDefaults: LeavePolicyStateModel = {
  leavePolicies: [],
  selectedLeavePolicy: null,
  isLoading: false,
  isSaving: false,
  error: null,
};