import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse, ShiftChangeRequest, ShiftChangeRequestCreateRequest, ShiftChangeRequestReviewRequest, ShiftChangeRequestSearchRequest} from '../models';

@Service()
export class ShiftChangeRequestService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/shiftChangeRequest';

  create(request: ShiftChangeRequestCreateRequest): Observable<APIResponse<ShiftChangeRequest>> {
    return this.http.post<APIResponse<ShiftChangeRequest>>(this.baseUrl, request);
  }

  getMyRequests(): Observable<APIResponse<ShiftChangeRequest[]>> {
    return this.http.get<APIResponse<ShiftChangeRequest[]>>(`${this.baseUrl}/my`);
  }

  search(request: ShiftChangeRequestSearchRequest): Observable<APIResponse<ShiftChangeRequest[]>> {
    return this.http.post<APIResponse<ShiftChangeRequest[]>>(`${this.baseUrl}/search`, request);
  }

  approve(id: number, request: ShiftChangeRequestReviewRequest): Observable<APIResponse<ShiftChangeRequest>> {
    return this.http.patch<APIResponse<ShiftChangeRequest>>(`${this.baseUrl}/${id}/approve`, request);
  }

  reject(id: number, request: ShiftChangeRequestReviewRequest): Observable<APIResponse<ShiftChangeRequest>> {
    return this.http.patch<APIResponse<ShiftChangeRequest>>(`${this.baseUrl}/${id}/reject`, request);
  }

  cancel(id: number): Observable<APIResponse<ShiftChangeRequest>> {
    return this.http.patch<APIResponse<ShiftChangeRequest>>(`${this.baseUrl}/${id}/cancel`, {},
    );
  }
}