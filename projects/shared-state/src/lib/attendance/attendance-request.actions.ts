import { AttendanceRequestApproveRequest, AttendanceRequestCreateRequest, AttendanceRequestRejectRequest, AttendanceRequestSearchRequest } from 'shared-api';

export namespace AttendanceRequestActions {
  export class Search {
    static readonly type = '[Attendance Request] Search';
    constructor(public payload: AttendanceRequestSearchRequest) {}
  }

  export class GetById {
    static readonly type = '[Attendance Request] Get By Id';
    constructor(public id: number) {}
  }

  export class Create {
    static readonly type = '[Attendance Request] Create';
    constructor(public payload: AttendanceRequestCreateRequest) {}
  }

  export class Approve {
    static readonly type = '[Attendance Request] Approve';
    constructor(
      public id: number,
      public payload: AttendanceRequestApproveRequest,
    ) {}
  }

  export class Reject {
    static readonly type = '[Attendance Request] Reject';
    constructor(
      public id: number,
      public payload: AttendanceRequestRejectRequest,
    ) {}
  }

  export class ClearSelected {
    static readonly type = '[Attendance Request] Clear Selected';
  }
}