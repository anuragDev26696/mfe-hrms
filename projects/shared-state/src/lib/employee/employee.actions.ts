export namespace EmployeeStateActions {
  export class SetEmployeeId {
    static readonly type = '[Employee] Set Employee Id';
    constructor(public id: string | null) {}
  }
  export class GetEmployeeById {
    static readonly type = '[Employee] Get Employee By Id';
    constructor(public id: string) {}
  }
  export class UpdateEmployee {
    static readonly type = '[Employee] Update Employee';
    constructor(public id: string, public req: unknown) {}
  }
  export class CreateEmployee {
    static readonly type = '[Employee] Create Employee';
    constructor(public req: unknown) {}
  }
}
