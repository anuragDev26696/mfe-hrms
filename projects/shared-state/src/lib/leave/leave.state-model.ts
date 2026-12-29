import { LeaveRequestResponse, LeaveFilter, PagedData } from 'shared-api';

export interface LeaveStateModel {
  applications: PagedData<LeaveRequestResponse>;
  selectedApplication: LeaveRequestResponse | null;
  filter: LeaveFilter;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const leaveApplicationDefaults: LeaveStateModel = {
  applications: {items: [], pageNumber: 1, pageSize: 10, totalPages: 0, totalRecords: 0},
  selectedApplication: null,
  filter: {pageNumber: 1, pageSize: 10},
  isLoading: false,
  isSaving: false,
  error: null,
};
