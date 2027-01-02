import { Attendance, AttendanceDashboard, AttendanceMonthlySummary, AttendanceMonthlySummarySearchRequest, AttendanceReportItem, AttendanceReportSearchRequest, AttendanceSearchRequest, PagedData } from 'shared-api';

export interface AttendanceStateModel {
  today: Attendance | null;
  attendances: PagedData<Attendance>;
  selectedAttendance: Attendance | null;
  filter: AttendanceSearchRequest;

  dashboard: AttendanceDashboard | null;
  dashboardDate: string | null;

  report: PagedData<AttendanceReportItem>;
  reportFilter: AttendanceReportSearchRequest;

  monthlySummary: PagedData<AttendanceMonthlySummary>;
  monthlySummaryFilter: AttendanceMonthlySummarySearchRequest;

  isTodayLoading: boolean;
  isLoading: boolean;
  isSaving: boolean;

  isDashboardLoading: boolean;
  isReportLoading: boolean;
  isMonthlySummaryLoading: boolean;

  error: string | null;
}

const emptyPagedData = <T>(): PagedData<T> => ({
  items: [],
  pageNumber: 1,
  pageSize: 10,
  totalPages: 0,
  totalRecords: 0,
});

export const attendanceStateDefaults: AttendanceStateModel = {
  today: null,
  attendances: emptyPagedData<Attendance>(),
  selectedAttendance: null,
  filter: {
    pageNumber: 1,
    pageSize: 10,
  },

  dashboard: null,
  dashboardDate: null,

  report: emptyPagedData<AttendanceReportItem>(),
  reportFilter: {
    pageNumber: 1,
    pageSize: 10,
  },

  monthlySummary: emptyPagedData<AttendanceMonthlySummary>(),
  monthlySummaryFilter: {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    employeeId: null,
  },

  isTodayLoading: false,
  isLoading: false,
  isSaving: false,

  isDashboardLoading: false,
  isReportLoading: false,
  isMonthlySummaryLoading: false,

  error: null,
};