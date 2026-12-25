import { Role } from "./role.model";

export type EmployeeReq = {
  id: number;
  name: string;
  email: string;
  mobile: string;
  primaryRoleId: number;
  gender: string;
  dateOfBirth: string | null;
  joiningDate: string | null;
  employeeId: string | null;
  designation: string | null;
  resignationDate: string | null;
  isActive: boolean;
};

export interface Employee extends EmployeeReq {
  userId: number;
  primaryRole: Role | null;
  createdAt: string;
  updatedAt: string;
  createdBy: number;
  updatedBy: number;
  isDeleted: boolean;
  deletedAt: string | null;
}