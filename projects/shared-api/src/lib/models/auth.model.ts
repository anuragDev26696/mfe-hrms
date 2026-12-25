import { APIFilter } from "./api.model";
import { UserDepartment } from "./user.model";

export type SessionFilter = Partial<APIFilter & {
  isActive: boolean,
  userId: number,
  status: string
}>;

export type LoginReq = {
  email: string,
  password: string,
  deviceName: string
}


export interface AuthUser {
  createdAt: string;
  email: string;
  id: number;
  isActive: boolean;
  name: string;
  primaryRoleId: number;
  primaryRoleName: string;
  roles: Array<{id: number, name: string, isPrimary: boolean}>;
  updatedAt: string;
  updatedBy: number;
}

export interface AuthProfile extends AuthUser {
  dateOfBirth: string | null;
  departments: UserDepartment[];
  designation: string | null;
  employeeId: string | null;
  gender: string | null;
  isDeleted: boolean;
  joiningDate: string | null;
  mobile: string | null;
  resignationDate: string | null;
}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  user: AuthUser;
}

export interface ForgotPasswordRes {token:string, expiresAt: string;}