import { Selector } from '@ngxs/store';

import { RoleStateModel } from './role.state-model';
import { RoleState } from './role.state';
import { Permission, Role } from 'shared-api';

export class RoleSelectors {
  @Selector([RoleState])
  static roles(state: RoleStateModel): Role[] | null {
    return state.roles;
  }

  @Selector([RoleState])
  static selectedRoleId(state: RoleStateModel): number | null {
    return state.selectedRoleId;
  }

  @Selector([RoleState])
  static selectedRolePermissions(state: RoleStateModel): Permission[] | null {
    if (state.selectedRoleId === null) {
      return null;
    }
    return state.permissionsByRole[state.selectedRoleId] ?? null;
  }

  @Selector([RoleState])
  static isLoading(state: RoleStateModel): boolean {
    return state.isLoading;
  }

  @Selector([RoleState])
  static loadingPermissionsRoleId(state: RoleStateModel): number | null {
    return state.loadingPermissionsRoleId;
  }

  @Selector([RoleState])
  static savingPermissionsRoleId(state: RoleStateModel): number | null {
    return state.savingPermissionsRoleId;
  }

  @Selector([RoleState])
  static error(state: RoleStateModel): string | null {
    return state.error;
  }
}