import { AuthProfile, AuthUser, SessionFilter } from 'shared-api';

export interface AuthStateModel {
  user: AuthUser | AuthProfile | null;
  permissions: string[];
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  resetToken: string | null;
  resetTokenExpiresAt: string | null;
  sessions: unknown | null;
  sessionsFilter: SessionFilter | null;
  isSessionsLoading: boolean;
  sessionsError: string | null;
  revokingSessionId: string | null;
}

export const authStateDefaults: AuthStateModel = {
  user: null,
  permissions: [],
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,
  resetToken: null,
  resetTokenExpiresAt: null,
  sessions: null,
  sessionsFilter: {pageNumber: 1, pageSize: 10},
  isSessionsLoading: false,
  sessionsError: null,
  revokingSessionId: null,
};