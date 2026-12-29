import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse } from '../models/api.model';
import {
  LeaveTypeCreateRequest,
  LeaveTypeResponse,
  LeaveTypeUpdateRequest,
} from '../models/leave-type.model';

@Service()
export class LeaveTypeService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/leavetype';

  getAll(): Observable<APIResponse<LeaveTypeResponse[]>> {
    return this.http.get<APIResponse<LeaveTypeResponse[]>>(this.endpoint);
  }

  getById(id: number): Observable<APIResponse<LeaveTypeResponse>> {
    return this.http.get<APIResponse<LeaveTypeResponse>>(
      `${this.endpoint}/${id}`,
    );
  }

  create(
    request: LeaveTypeCreateRequest,
  ): Observable<APIResponse<LeaveTypeResponse>> {
    return this.http.post<APIResponse<LeaveTypeResponse>>(
      this.endpoint,
      request,
    );
  }

  update(
    id: number,
    request: LeaveTypeUpdateRequest,
  ): Observable<APIResponse<LeaveTypeResponse>> {
    return this.http.put<APIResponse<LeaveTypeResponse>>(
      `${this.endpoint}/${id}`,
      request,
    );
  }

  delete(id: number): Observable<APIResponse<boolean>> {
    return this.http.delete<APIResponse<boolean>>(
      `${this.endpoint}/${id}`,
    );
  }
}