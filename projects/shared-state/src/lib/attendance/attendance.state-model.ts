import { Attendance, AttendanceSearchRequest, PagedData } from 'shared-api';

export interface AttendanceStateModel {
  today: Attendance | null;
  attendances: PagedData<Attendance>;
  selectedAttendance: Attendance | null;
  filter: AttendanceSearchRequest;
  isTodayLoading: boolean;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const attendanceStateDefaults: AttendanceStateModel = {
  today: null,
  attendances: {items: [], pageNumber: 1, pageSize: 10, totalPages: 0, totalRecords: 0},
  selectedAttendance: null,
  filter: {
    pageNumber: 1,
    pageSize: 10,
  },
  isTodayLoading: false,
  isLoading: false,
  isSaving: false,
  error: null,
};