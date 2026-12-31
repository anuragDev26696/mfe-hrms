import { EmployeeShiftAssignmentRequest } from 'shared-api';

export namespace ShiftAssignmentActions {
  export class Assign {
    static readonly type = '[Employee Shift Assignment] Assign';
    constructor(public request: EmployeeShiftAssignmentRequest) {}
  }

  export class GetHistory {
    static readonly type = '[Employee Shift Assignment] Get History';
    constructor(public employeeId: number) {}
  }

  export class GetCurrent {
    static readonly type = '[Employee Shift Assignment] Get Current';
    constructor(
      public employeeId: number,
      public date?: string,
    ) {}
  }

  export class Clear {
    static readonly type = '[Employee Shift Assignment] Clear';
  }
}
