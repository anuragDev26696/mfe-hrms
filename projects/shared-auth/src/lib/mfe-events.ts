export interface MessagePayload {
  message: string;
}

export interface EmployeeCreatedPayload {
  employeeId: string;
  employeeName: string;
}

export interface DepartmentUpdatedPayload {
  departmentId: string;
  departmentName: string;
}

export interface MfeEventMap {
  SHELL_MESSAGE: MessagePayload;
  EMPLOYEE_TO_DEPARTMENT: MessagePayload;
  EMPLOYEE_MESSAGE: MessagePayload;
  EMPLOYEE_CREATED: EmployeeCreatedPayload;
  DEPARTMENT_UPDATED: DepartmentUpdatedPayload;
}

export type MfeEvent = {
  [K in keyof MfeEventMap]: {
    type: K;
    payload: MfeEventMap[K];
  };
}[keyof MfeEventMap];