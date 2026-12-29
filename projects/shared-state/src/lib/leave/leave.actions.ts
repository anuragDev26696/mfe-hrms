import { LeaveRequestCreate, LeaveFilter, LeaveApproveRequest, LeaveRejectRequest } from 'shared-api';

export namespace LeaveActions {
  export class Search {
    static readonly type = '[Leave Application] Search';
    constructor(public request: LeaveFilter) {}
  }

  export class GetById {
    static readonly type = '[Leave Application] Get By Id';
    constructor(public id: number) {}
  }

  export class Create {
    static readonly type = '[Leave Application] Create';
    constructor(public request: LeaveRequestCreate) {}
  }

  export class Approve {
    static readonly type = '[Leave Application] Approve';
    constructor(
      public id: number,
      public request: LeaveApproveRequest,
    ) {}
  }

  export class Reject {
    static readonly type = '[Leave Application] Reject';
    constructor(
      public id: number,
      public request: LeaveRejectRequest,
    ) {}
  }

  export class ClearSelected {
    static readonly type = '[Leave Application] Clear Selected';
  }

  export class ClearError {
    static readonly type = '[Leave Application] Clear Error';
  }
}
