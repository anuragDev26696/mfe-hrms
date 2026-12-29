import {
  EmployeeCreateRequest,
  EmployeeSearchRequest,
  EmployeeResignationRequest,
  EmployeeRoleAssignmentRequest,
  EmployeeStatusChangeRequest,
} from 'shared-api';

export namespace EmployeeActions {
  export class Search {
    static readonly type = '[Employee] Search';
    constructor(public request: EmployeeSearchRequest) {}
  }

  export class GetById {
    static readonly type = '[Employee] Get By Id';
    constructor(public id: number) {}
  }

  export class Create {
    static readonly type = '[Employee] Create';
    constructor(public request: EmployeeCreateRequest) {}
  }

  export class Update {
    static readonly type = '[Employee] Update';
    constructor(public id: number, public request: EmployeeCreateRequest) {}
  }

  export class Delete {
    static readonly type = '[Employee] Delete';
    constructor(public id: number) {}
  }

  export class ChangeAccountStatus {
    static readonly type = '[Employee] Change Account Status';
    constructor(public id: number, public request: EmployeeStatusChangeRequest) {}
  }

  export class Resign {
    static readonly type = '[Employee] Resign';
    constructor(public id: number, public request: EmployeeResignationRequest) {}
  }

  export class AssignRoles {
    static readonly type = '[Employee] Assign Roles';
    constructor(public id: number, public request: EmployeeRoleAssignmentRequest) {}
  }

  export class ClearSelected {
    static readonly type = '[Employee] Clear Selected';
  }

  export class Import {
    static readonly type = '[Employee] Import';
    constructor(public file: File) {}
  }

  export class Export {
    static readonly type = '[Employee] Export';
  }
}
