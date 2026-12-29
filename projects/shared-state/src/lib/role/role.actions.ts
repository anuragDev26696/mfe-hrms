import { RolePermissionAssignmentRequest } from 'shared-api';

export namespace RoleActions {
  export class Load {
    static readonly type = '[Role] Load';

    constructor(public force = false) {}
  }

  export class LoadPermissions {
    static readonly type = '[Role] Load Permissions';

    constructor(
      public roleId: number,
      public force = false,
    ) {}
  }

  export class AssignPermissions {
    static readonly type = '[Role] Assign Permissions';

    constructor(
      public roleId: number,
      public request: RolePermissionAssignmentRequest,
    ) {}
  }

  export class ClearSelected {
    static readonly type = '[Role] Clear Selected';
  }
}