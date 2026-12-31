import { ShiftCreateRequest, ShiftSearchRequest, ShiftStatusUpdateRequest, ShiftUpdateRequest} from 'shared-api';

export namespace ShiftActions {
  export class Search {
    static readonly type = '[Shift] Search';
    constructor(public payload: ShiftSearchRequest) {}
  }

  export class GetById {
    static readonly type = '[Shift] Get By Id';
    constructor(public id: number) {}
  }

  export class Create {
    static readonly type = '[Shift] Create';
    constructor(public payload: ShiftCreateRequest) {}
  }

  export class Update {
    static readonly type = '[Shift] Update';
    constructor(
      public id: number,
      public payload: ShiftUpdateRequest,
    ) {}
  }

  export class UpdateStatus {
    static readonly type = '[Shift] Update Status';
    constructor(
      public id: number,
      public payload: ShiftStatusUpdateRequest,
    ) {}
  }

  export class ClearSelected {
    static readonly type = '[Shift] Clear Selected';
  }
}