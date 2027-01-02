import { ReligionRequest } from 'shared-api';

export namespace ReligionActions {
  export class Load {
    static readonly type = '[Religion] Load';
    constructor(public includeInactive = false, public force = false) {}
  }

  export class GetById {
    static readonly type = '[Religion] Get By Id';
    constructor(public id: number) {}
  }

  export class Create {
    static readonly type = '[Religion] Create';
    constructor(public request: ReligionRequest) {}
  }

  export class Update {
    static readonly type = '[Religion] Update';

    constructor(
      public id: number,
      public request: ReligionRequest,
    ) {}
  }

  export class UpdateStatus {
    static readonly type = '[Religion] Update Status';

    constructor(
      public id: number,
      public isActive: boolean,
    ) {}
  }
}
