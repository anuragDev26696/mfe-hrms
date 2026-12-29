import {
  LeaveTypeCreateRequest,
  LeaveTypeUpdateRequest,
} from 'shared-api';

export namespace LeaveTypeActions {
  export class Load {
    static readonly type = '[Leave Type] Load';
    constructor(public force = false) {}
  }

  export class GetById {
    static readonly type = '[Leave Type] Get By Id';
    constructor(public id: number) {}
  }

  export class Create {
    static readonly type = '[Leave Type] Create';
    constructor(public request: LeaveTypeCreateRequest) {}
  }

  export class Update {
    static readonly type = '[Leave Type] Update';
    constructor(
      public id: number,
      public request: LeaveTypeUpdateRequest,
    ) {}
  }

  export class Delete {
    static readonly type = '[Leave Type] Delete';
    constructor(public id: number) {}
  }

  export class ClearSelected {
    static readonly type = '[Leave Type] Clear Selected';
  }
}