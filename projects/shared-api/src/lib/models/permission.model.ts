import { UserRoles } from "../enums";

export interface Permission
{
    id: number;
    name: string;
    resource: string;
    action: string;
    description: string;
    isBasic: boolean;
    isSystem: boolean;
}

export interface RolePermission
{
    roleId: number;
    role: UserRoles;
    permissionId: number;
    permission: Permission;
}

export interface RolePermissionAssignmentRequest {
  permissionIds: number[];
}