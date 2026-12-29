import { LeavePolicyCreateRequest, LeavePolicyUpdateRequest } from 'shared-api';

export namespace LeavePolicyActions {
  export class Load {
    static readonly type = '[Leave Policy] Load';
    constructor(public force = false) {}
  }

  export class GetById {
    static readonly type = '[Leave Policy] Get By Id';
    constructor(public id: number) {}
  }

  export class Create {
    static readonly type = '[Leave Policy] Create';
    constructor(public request: LeavePolicyCreateRequest) {}
  }

  export class Update {
    static readonly type = '[Leave Policy] Update';
    constructor(
      public id: number,
      public request: LeavePolicyUpdateRequest,
    ) {}
  }

  export class Delete {
    static readonly type = '[Leave Policy] Delete';
    constructor(public id: number) {}
  }

  export class ClearSelected {
    static readonly type = '[Leave Policy] Clear Selected';
  }
}