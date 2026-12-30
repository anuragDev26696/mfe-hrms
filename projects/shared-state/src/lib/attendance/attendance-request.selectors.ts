import { Selector } from '@ngxs/store';
import { AttendanceRequestStateModel } from './attendance-request.state-model';
import { AttendanceRequestState } from './attendance-request.state';
import { Attendance, AttendanceRequest, AttendanceRequestSearchRequest, PagedData } from 'shared-api';

export class AttendanceRequestSelectors {
  @Selector([AttendanceRequestState])
  static requests(state: AttendanceRequestStateModel): PagedData<AttendanceRequest> {
    return state.requests;
  }
  @Selector([AttendanceRequestState])
  static selectedRequest(state: AttendanceRequestStateModel): AttendanceRequest | null {
    return state.selectedRequest;
  }

  @Selector([AttendanceRequestState])
  static filter(state: AttendanceRequestStateModel): AttendanceRequestSearchRequest {
    return state.filter;
  }

  @Selector([AttendanceRequestState])
  static isLoading(state: AttendanceRequestStateModel): boolean {
    return state.isLoading;
  }

  @Selector([AttendanceRequestState])
  static isDetailsLoading(state: AttendanceRequestStateModel): boolean {
    return state.isDetailsLoading;
  }

  @Selector([AttendanceRequestState])
  static isSaving(state: AttendanceRequestStateModel): boolean {
    return state.isSaving;
  }

  @Selector([AttendanceRequestState])
  static reviewingRequestId(state: AttendanceRequestStateModel): number | null {
    return state.reviewingRequestId;
  }

  @Selector([AttendanceRequestState])
  static error(state: AttendanceRequestStateModel): string | null {
    return state.error;
  }
}