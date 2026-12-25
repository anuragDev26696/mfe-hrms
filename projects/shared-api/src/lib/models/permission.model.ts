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
    rolePermissions: Array<RolePermission>;
}

export interface RolePermission
{
    roleId: number;
    role: UserRoles;
    permissionId: number;
    permission: Permission;
}