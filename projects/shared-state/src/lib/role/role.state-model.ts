import { Permission, Role } from 'shared-api';

export interface RoleStateModel {
  roles: Role[] | null;
  selectedRoleId: number | null;
  permissionsByRole: Record<number, Permission[]>;
  isLoading: boolean;
  loadingPermissionsRoleId: number | null;
  savingPermissionsRoleId: number | null;
  error: string | null;
}

export const roleStateDefault = {
  roles: null,
  selectedRoleId: null,
  permissionsByRole: {},
  isLoading: false,
  loadingPermissionsRoleId: null,
  savingPermissionsRoleId: null,
  error: null,
}