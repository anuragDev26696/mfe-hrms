
import {
  AttendanceRequest,
  AttendanceRequestSearchRequest,
  PagedData,
} from 'shared-api';

export interface AttendanceRequestStateModel {
  requests: PagedData<AttendanceRequest>;
  selectedRequest: AttendanceRequest | null;
  filter: AttendanceRequestSearchRequest;
  isLoading: boolean;
  isDetailsLoading: boolean;
  isSaving: boolean;
  reviewingRequestId: number | null;
  error: string | null;
}

export const attendanceRequestStateDefaults: AttendanceRequestStateModel = {
  requests: {items: [], pageNumber: 1, pageSize: 10, totalPages: 0, totalRecords: 0},
  selectedRequest: null,
  filter: {
    pageNumber: 1,
    pageSize: 10,
  },
  isLoading: false,
  isDetailsLoading: false,
  isSaving: false,
  reviewingRequestId: null,
  error: null,
};