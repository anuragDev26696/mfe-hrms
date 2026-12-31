import { ShiftChangeRequest } from 'shared-api';

export interface ShiftChangeRequestStateModel {
  myRequests: ShiftChangeRequest[];
  requests: ShiftChangeRequest[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const shiftRequestChangeStateDefault: ShiftChangeRequestStateModel = {
  myRequests: [],
  requests: [],
  isLoading: false,
  isSaving: false,
  error: null,
}