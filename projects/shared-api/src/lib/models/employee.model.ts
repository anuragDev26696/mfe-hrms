import { APIFilter } from './api.model';

export type EmployeeGender = 'Male' | 'Female' | 'Other';

export interface EmployeeDepartmentRequest {
  departmentId: number;
  subDepartmentId: number | null;
  isPrimary: boolean;
}

export interface EmployeeDepartmentResponse extends EmployeeDepartmentRequest {
  id: number;
  departmentName: string;
  subDepartmentName: string | null;
  createdAt: string;
}

export interface EmployeeRoleResponse {
  id: number;
  name: string;
  isPrimary: boolean;
}

export interface EmployeeCreateRequest {
  name: string;
  email: string;
  mobile: string;
  primaryRoleId: number;
  roleIds?: number[] | null;
  designation: string | null;
  departments: EmployeeDepartmentRequest[];
  gender: EmployeeGender | null;
  religionId: number | null;
  dateOfBirth: string | null;
  joiningDate: string | null;
  employeeId: string | null;
  resignationDate: string | null;
  isActive: boolean;
}

export interface EmployeeResponse extends Omit<EmployeeCreateRequest, 'departments' | 'roleIds'> {
  id: number;
  primaryRoleName: string;
  religionName: string | null;
  roles: EmployeeRoleResponse[];
  departments: EmployeeDepartmentResponse[];
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export type EmployeeSearchRequest = Partial<APIFilter & {
  isActive?: boolean | null;
  roleIds?: number[] | null;
  departmentIds?: number[] | null;
  gender?: EmployeeGender | null;
  employeeId?: string | null;
  isDeleted?: boolean | null;
}>;

export interface EmployeeSearchItem {
  employee: EmployeeResponse;
  userId: number;
  primaryRoleId: number;
}

export interface EmployeeStatusChangeRequest {
  isActive: boolean;
}

export interface EmployeeResignationRequest {
  resignationDate: string;
}

export interface EmployeeRoleAssignmentRequest {
  roleIds: number[];
  primaryRoleId: number;
}

export interface EmployeeImportRow {
  name: string;
  email: string;
  mobile: string;
  primaryRole: string;
  roles: string[];
  department: string;
  subDepartment?: string | null;
  gender?: EmployeeGender | null;
  dateOfBirth?: string | null;
  joiningDate?: string | null;
  employeeId?: string | null;
  resignationDate?: string | null;
  isActive: boolean;
}

export interface EmployeeExport {
  employeeId: string | null;
  name: string;
  email: string;
  mobile: string;
  primaryRole: string;
  gender: EmployeeGender | null;
  designation: string | null;
  dateOfBirth: string | null;
  joiningDate: string | null;
  resignationDate: string | null;
  isActive: boolean;
  department: string;
  subDepartment: string | null;
}
