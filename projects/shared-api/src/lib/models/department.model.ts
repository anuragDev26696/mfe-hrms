import { APIFilter } from "./api.model";
import { EmployeeResponse } from "./employee.model";

export interface Department extends DepartmentRequest {
  id: number;
  parentDepartmentName: string | null;
  isDeleted: boolean;
  deletedAt: string;
}
export interface DepartmentRequest {
  name: string;
  parentDepartmentId: number | null;
  isActive: boolean;
}

export type DepartmentSearchDto = Partial<APIFilter & {
  isDeleted: boolean;
}>;

export type EmployeeDepartment = {
    id: number;
    employeeId: number;
    employee: EmployeeResponse;
    departmentId: number;
    department: Department;
    subDepartmentId: number|null;
    subDepartment: Department|null;
    isPrimary: boolean
    createdAt: string;
    updatedAt: string;
}