import { UserRoles } from "../enums";
import { RefreshToken } from "./refresh-token.model";

export interface User
{
    id: number;
    name: string;
    email: string;
    isActive: boolean;
    primaryRoleId: number;
    primaryRole: UserRoles;
    userRoles: Array<UserRole>;
    createdAt: string;
    updatedAt: string;
    updatedBy: number;
    refreshTokens: Array<RefreshToken>;
}

export interface UserRole
{
    userId: number;
    user: User;
    roleId: number;
    role: UserRoles;
}

export interface UserDepartment {
  id: number;
  departmentName: string;
  subDepartmentName: string;
  createdAt: string;
  departmentId: number;
  subDepartmentId: number;
  isPrimary: boolean;
}