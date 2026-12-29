import { LoginReq, SessionFilter } from 'shared-api';

export namespace AuthActions {
  export class InitializeSession {
    static readonly type = '[Auth] Initialize Session';
  }

  export class Login {
    static readonly type = '[Auth] Login';
    constructor(public payload: LoginReq) {}
  }

  export class LoadMe {
    static readonly type = '[Auth] Load Me';
  }

  export class LoadPermissions {
    static readonly type = '[Auth] Load Permissions';
  }

  export class RefreshToken {
    static readonly type = '[Auth] Refresh Token';
  }

  export class Logout {
    static readonly type = '[Auth] Logout';
  }

  export class ForgotPassword {
    static readonly type = '[Auth] Forgot Password';
    constructor(public email: string) {}
  }

  export class ResetPassword {
    static readonly type = '[Auth] Reset Password';
    constructor(public token: string, public newPassword: string) {}
  }

  export class ChangePassword {
    static readonly type = '[Auth] Change Password';
    constructor(public currentPassword: string, public newPassword: string) {}
  }

  export class FetchSessions {
    static readonly type = '[Auth] Fetch Sessions';
    constructor(public filter: SessionFilter) {}
  }

  export class RevokeSession {
    static readonly type = '[Auth] Revoke Session';
    constructor(public sessionId: string) {}
  }

  export class ClearSessions {
    static readonly type = '[Auth] Clear Sessions';
  }

  export class SessionExpired {
    static readonly type = '[Auth] Session Expired';
  }
}