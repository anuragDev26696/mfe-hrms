import { RolePermission } from "./permission.model";
import { User, UserRole } from "./user.model";

export interface Role
{
    id: number;
    name: string;
    primaryUsers: Array<User>;
    userRoles: Array<UserRole>;
    rolePermissions: Array<RolePermission>;
}