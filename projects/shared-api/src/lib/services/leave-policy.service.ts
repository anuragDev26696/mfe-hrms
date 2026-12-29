import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse, LeavePolicyCreateRequest, LeavePolicyResponse, LeavePolicyUpdateRequest } from '../models';

@Service()
export class LeavePolicyService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/leavepolicy';

  getAll(): Observable<APIResponse<LeavePolicyResponse[]>> {
    return this.http.get<APIResponse<LeavePolicyResponse[]>>(this.endpoint);
  }

  create(request: LeavePolicyCreateRequest): Observable<APIResponse<LeavePolicyResponse>> {
    return this.http.post<APIResponse<LeavePolicyResponse>>(
      this.endpoint,
      request,
    );
  }

  update(id: number, request: LeavePolicyUpdateRequest): Observable<APIResponse<LeavePolicyResponse>> {
    return this.http.put<APIResponse<LeavePolicyResponse>>(
      `${this.endpoint}/${id}`,
      request,
    );
  }

  delete(id: number): Observable<APIResponse<boolean>> {
    return this.http.delete<APIResponse<boolean>>(`${this.endpoint}/${id}`);
  }
}