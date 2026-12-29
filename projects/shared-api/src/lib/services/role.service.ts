import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse, Permission, Role, RolePermissionAssignmentRequest } from '../models';

@Service()
export class RoleService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/role';

  getAll(): Observable<APIResponse<Role[]>> {
    return this.http.get<APIResponse<Role[]>>(this.endpoint);
  }

  getPermissions(roleId: number): Observable<APIResponse<Permission[]>> {
    return this.http.get<APIResponse<Permission[]>>(`${this.endpoint}/${roleId}/permissions`);
  }

  assignPermissions(roleId: number, request: RolePermissionAssignmentRequest): Observable<APIResponse<unknown>> {
    return this.http.post<APIResponse<unknown>>(`${this.endpoint}/${roleId}/permissions`, request);
  }
}