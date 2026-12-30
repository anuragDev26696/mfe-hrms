import { AttendanceCheckInRequest, AttendanceCheckOutRequest, AttendanceManualMarkRequest, AttendanceSearchRequest } from 'shared-api';

export namespace AttendanceActions {
  export class GetToday {
    static readonly type = '[Attendance] Get Today';
  }

  export class CheckIn {
    static readonly type = '[Attendance] Check In';
    constructor(public payload: AttendanceCheckInRequest) {}
  }

  export class CheckOut {
    static readonly type = '[Attendance] Check Out';
    constructor(public payload: AttendanceCheckOutRequest) {}
  }

  export class Search {
    static readonly type = '[Attendance] Search';
    constructor(public payload: AttendanceSearchRequest) {}
  }

  export class MarkAttendance {
    static readonly type = '[Attendance] Mark Attendance';
    constructor(public payload: AttendanceManualMarkRequest) {}
  }

  export class ClearSelected {
    static readonly type = '[Attendance] Clear Selected';
  }
}