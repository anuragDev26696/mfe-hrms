
import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  APIResponse,
  PagedData,
  EmployeeCreateRequest,
  EmployeeResponse,
  EmployeeSearchRequest,
  EmployeeSearchItem,
  EmployeeStatusChangeRequest,
  EmployeeResignationRequest,
  EmployeeRoleAssignmentRequest,
} from '../models';

@Service()
export class EmployeeService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/employee';

  search(request: EmployeeSearchRequest): Observable<APIResponse<PagedData<EmployeeResponse>>> {
    return this.http.post<APIResponse<PagedData<EmployeeResponse>>>(`${this.endpoint}/search`, request);
  }

  getById(id: number): Observable<APIResponse<EmployeeResponse>> {
    return this.http.get<APIResponse<EmployeeResponse>>(`${this.endpoint}/${id}`);
  }

  create(request: EmployeeCreateRequest): Observable<APIResponse<EmployeeResponse>> {
    return this.http.post<APIResponse<EmployeeResponse>>(this.endpoint, request);
  }

  update(id: number, request: EmployeeCreateRequest): Observable<APIResponse<EmployeeResponse>> {
    return this.http.put<APIResponse<EmployeeResponse>>(`${this.endpoint}/${id}`, request);
  }
  delete(id: number): Observable<APIResponse<boolean>> {
    return this.http.delete<APIResponse<boolean>>(`${this.endpoint}/${id}`);
  }

  changeAccountStatus(id: number, request: EmployeeStatusChangeRequest): Observable<APIResponse<boolean>> {
    return this.http.patch<APIResponse<boolean>>(`${this.endpoint}/${id}/account-status`, request);
  }

  resign(id: number, request: EmployeeResignationRequest): Observable<APIResponse<boolean>> {
    return this.http.patch<APIResponse<boolean>>(`${this.endpoint}/${id}/resign`, request);
  }

  assignRoles(id: number, request: EmployeeRoleAssignmentRequest): Observable<APIResponse<boolean>> {
    return this.http.post<APIResponse<boolean>>(`${this.endpoint}/${id}/roles`, request);
  }

  import(file: File): Observable<APIResponse<{ importedCount: number }>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<APIResponse<{ importedCount: number }>>(`${this.endpoint}/import`, formData);
  }

  export(): Observable<Blob> {
    return this.http.get(`${this.endpoint}/export`, {
      responseType: 'blob',
    });
  }
}
