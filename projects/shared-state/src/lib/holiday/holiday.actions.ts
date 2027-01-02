import { HolidayRequest } from 'shared-api';

export namespace HolidayActions {
  export class GetByYear {
    static readonly type = '[Holiday] Get By Year';

    constructor(public year: number) {}
  }

  export class GetById {
    static readonly type = '[Holiday] Get By Id';
    constructor(public id: number) {}
  }

  export class Create {
    static readonly type = '[Holiday] Create';
    constructor(public payload: HolidayRequest) {}
  }

  export class Update {
    static readonly type = '[Holiday] Update';

    constructor(
      public id: number,
      public payload: HolidayRequest,
    ) {}
  }

  export class Delete {
    static readonly type = '[Holiday] Delete';
    constructor(public id: number) {}
  }

  export class ClearSelected {
    static readonly type = '[Holiday] Clear Selected';
  }
}