import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse, LeaveApproveRequest, LeaveRejectRequest, LeaveRequestCreate, LeaveRequestResponse, LeaveFilter, PagedData } from '../models';

@Service()
export class LeaveService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/leave';

  getById(id: number): Observable<APIResponse<LeaveRequestResponse>> {
    return this.http.get<APIResponse<LeaveRequestResponse>>(`${this.endpoint}/${id}`);
  }

  search(request: LeaveFilter): Observable<APIResponse<PagedData<LeaveRequestResponse>>> {
    return this.http.post<APIResponse<PagedData<LeaveRequestResponse>>>(
      `${this.endpoint}/search`,
      request,
    );
  }

  create(request: LeaveRequestCreate): Observable<APIResponse<LeaveRequestResponse>> {
    return this.http.post<APIResponse<LeaveRequestResponse>>(
      this.endpoint,
      request,
    );
  }

  approve(id: number, request: LeaveApproveRequest): Observable<APIResponse<LeaveRequestResponse>> {
    return this.http.post<APIResponse<LeaveRequestResponse>>(
      `${this.endpoint}/${id}/approve`,
      request,
    );
  }

  reject(id: number, request: LeaveRejectRequest): Observable<APIResponse<LeaveRequestResponse>> {
    return this.http.post<APIResponse<LeaveRequestResponse>>(
      `${this.endpoint}/${id}/reject`,
      request,
    );
  }
}
