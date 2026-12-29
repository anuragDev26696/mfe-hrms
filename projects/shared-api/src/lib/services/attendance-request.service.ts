import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse, PagedData, AttendanceRequest, AttendanceRequestApproveRequest, AttendanceRequestCreateRequest, AttendanceRequestRejectRequest, AttendanceRequestSearchRequest } from '../models';

@Service()
export class AttendanceRequestService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/AttendanceRequest';

  create(request: AttendanceRequestCreateRequest): Observable<APIResponse<AttendanceRequest>> {
    return this.http.post<APIResponse<AttendanceRequest>>(this.apiUrl, request);
  }

  getById(id: number): Observable<APIResponse<AttendanceRequest>> {
    return this.http.get<APIResponse<AttendanceRequest>>(`${this.apiUrl}/${id}`);
  }

  search(request: AttendanceRequestSearchRequest): Observable<APIResponse<PagedData<AttendanceRequest>>> {
    return this.http.post<APIResponse<PagedData<AttendanceRequest>>>(`${this.apiUrl}/search`, request);
  }

  approve(id: number, request: AttendanceRequestApproveRequest = {}): Observable<APIResponse<AttendanceRequest>> {
    return this.http.post<APIResponse<AttendanceRequest>>(`${this.apiUrl}/${id}/approve`, request);
  }

  reject(id: number, request: AttendanceRequestRejectRequest): Observable<APIResponse<AttendanceRequest>> {
    return this.http.post<APIResponse<AttendanceRequest>>(`${this.apiUrl}/${id}/reject`, request);
  }
}
