import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoginReq, SessionFilter, APIResponse, AuthProfile, ForgotPasswordRes, LoginResponse, ActiveSession, PagedData, Permissions } from 'shared-api';
import { Observable } from 'rxjs';

@Service()
export class AuthService {
    private readonly http = inject(HttpClient)
    
    login(req: LoginReq): Observable<APIResponse<LoginResponse>>{
        return this.http.post<APIResponse<LoginResponse>>('/auth/login', req);
    }
    logout(deviceName: string): Observable<APIResponse<unknown>>{
        return this.http.post<APIResponse<unknown>>('/auth/logout', {deviceName});
    }
    me(): Observable<APIResponse<AuthProfile>>{
        return this.http.get<APIResponse<AuthProfile>>('/auth/me');
    }
    refresh(deviceName: string): Observable<APIResponse<unknown>>{
        return this.http.post<APIResponse<unknown>>('/auth/refresh', {deviceName});
    }
    changePassword(currentPassword: string, newPassword: string): Observable<APIResponse<unknown>>{
        return this.http.post<APIResponse<unknown>>('/auth/change-password', {currentPassword, newPassword});
    }
    forgotPassword(email: string): Observable<APIResponse<ForgotPasswordRes>>{
        return this.http.post<APIResponse<ForgotPasswordRes>>('/auth/forgot-password', {email});
    }
    resetPassword(token: string, newPassword: string): Observable<APIResponse<unknown>>{
        return this.http.post<APIResponse<unknown>>('/auth/reset-password', {token, newPassword});
    }
    fetchPermissions(): Observable<APIResponse<Permissions[]>>{
        return this.http.get<APIResponse<Permissions[]>>('/auth/permissions');
    }
    fetchSessions(req: SessionFilter): Observable<APIResponse<PagedData<ActiveSession>>>{
        return this.http.post<APIResponse<PagedData<ActiveSession>>>('/auth/sessions/all', req);
    }
    revokeSessions(sessionId: string): Observable<APIResponse<boolean>>{
        return this.http.post<APIResponse<boolean>>('/auth/sessions/revoke', {sessionId});
    }
}
