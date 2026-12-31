import { ShiftChangeRequestCreateRequest, ShiftChangeRequestReviewRequest, ShiftChangeRequestSearchRequest, } from 'shared-api';

export namespace ShiftChangeRequestActions {
  export class Create {
    static readonly type = '[Shift Change Request] Create';
    constructor(public payload: ShiftChangeRequestCreateRequest) {}
  }

  export class GetMyRequests {
    static readonly type = '[Shift Change Request] Get My Requests';
  }

  export class Search {
    static readonly type = '[Shift Change Request] Search';
    constructor(public payload: ShiftChangeRequestSearchRequest) {}
  }

  export class Approve {
    static readonly type = '[Shift Change Request] Approve';

    constructor(
      public id: number,
      public payload: ShiftChangeRequestReviewRequest,
    ) {}
  }

  export class Reject {
    static readonly type = '[Shift Change Request] Reject';

    constructor(
      public id: number,
      public payload: ShiftChangeRequestReviewRequest,
    ) {}
  }

  export class Cancel {
    static readonly type = '[Shift Change Request] Cancel';
    constructor(public id: number) {}
  }

  export class Clear {
    static readonly type = '[Shift Change Request] Clear';
  }
}