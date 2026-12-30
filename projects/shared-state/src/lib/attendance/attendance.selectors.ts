import { Selector } from '@ngxs/store';
import { AttendanceStateModel } from './attendance.state-model';
import { AttendanceState } from './attendance.state';
import { Attendance, AttendanceSearchRequest, PagedData } from 'shared-api';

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
}