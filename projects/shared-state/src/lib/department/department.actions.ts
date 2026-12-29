import { DepartmentRequest, DepartmentSearchDto } from 'shared-api';

export namespace DepartmentActions {
  export class Search {
    static readonly type = '[Department] Search';
    constructor(public request: DepartmentSearchDto) {}
  }

  export class GetById {
    static readonly type = '[Department] Get By Id';
    constructor(public id: number) {}
  }

  export class Create {
    static readonly type = '[Department] Create';
    constructor(public request: DepartmentRequest) {}
  }

  export class Update {
    static readonly type = '[Department] Update';
    constructor(public id: number, public request: DepartmentRequest) {}
  }

  export class Delete {
    static readonly type = '[Department] Delete';
    constructor(public readonly id: number) {}
  }

  export class Restore {
    static readonly type = '[Department] Restore';
    constructor(public id: number) {}
  }

  export class ClearSelected {
    static readonly type = '[Department] Clear Selected';
  }
}
