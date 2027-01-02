import { Selector } from '@ngxs/store';
import { AttendanceStateModel } from './attendance.state-model';
import { AttendanceState } from './attendance.state';
import { Attendance, AttendanceDashboard, AttendanceMonthlySummary, AttendanceMonthlySummarySearchRequest, AttendanceReportItem, AttendanceReportSearchRequest, AttendanceSearchRequest, PagedData } from 'shared-api';

export class AttendanceSelectors {
  @Selector([AttendanceState])
  static today(state: AttendanceStateModel): Attendance | null {
    return state.today;
  }

  @Selector([AttendanceState])
  static attendances(state: AttendanceStateModel): PagedData<Attendance> {
    return state.attendances;
  }

  @Selector([AttendanceState])
  static selectedAttendance(state: AttendanceStateModel): Attendance | null {
    return state.selectedAttendance;
  }

  @Selector([AttendanceState])
  static filter(state: AttendanceStateModel): AttendanceSearchRequest {
    return state.filter;
  }

  @Selector([AttendanceState])
  static isTodayLoading(state: AttendanceStateModel): boolean {
    return state.isTodayLoading;
  }

  @Selector([AttendanceState])
  static isLoading(state: AttendanceStateModel): boolean {
    return state.isLoading;
  }

  @Selector([AttendanceState])
  static isSaving(state: AttendanceStateModel): boolean {
    return state.isSaving;
  }

  @Selector([AttendanceState])
  static error(state: AttendanceStateModel): string | null {
    return state.error;
  }

  @Selector([AttendanceState])
  static dashboard(state: AttendanceStateModel): AttendanceDashboard | null {
    return state.dashboard;
  }

  @Selector([AttendanceState])
  static dashboardDate(state: AttendanceStateModel): string | null {
    return state.dashboardDate;
  }

  @Selector([AttendanceState])
  static isDashboardLoading(state: AttendanceStateModel): boolean {
    return state.isDashboardLoading;
  }

  @Selector([AttendanceState])
  static report(state: AttendanceStateModel): PagedData<AttendanceReportItem> {
    return state.report;
  }

  @Selector([AttendanceState])
  static reportFilter(state: AttendanceStateModel): AttendanceReportSearchRequest {
    return state.reportFilter;
  }

  @Selector([AttendanceState])
  static isReportLoading(state: AttendanceStateModel): boolean {
    return state.isReportLoading;
  }

  @Selector([AttendanceState])
  static monthlySummary(state: AttendanceStateModel): PagedData<AttendanceMonthlySummary> {
    return state.monthlySummary;
  }

  @Selector([AttendanceState])
  static monthlySummaryFilter(state: AttendanceStateModel): AttendanceMonthlySummarySearchRequest {
    return state.monthlySummaryFilter;
  }

  @Selector([AttendanceState])
  static isMonthlySummaryLoading(state: AttendanceStateModel): boolean {
    return state.isMonthlySummaryLoading;
  }
}