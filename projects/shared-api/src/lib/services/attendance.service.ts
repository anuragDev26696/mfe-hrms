import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse, PagedData } from '../models';
import { Attendance, AttendanceCheckInRequest, AttendanceCheckOutRequest, AttendanceManualMarkRequest, AttendanceSearchRequest } from '../models/attendance.model';

@Service()
export class AttendanceService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/Attendance';

  checkIn(request: AttendanceCheckInRequest = {}): Observable<APIResponse<Attendance>> {
    return this.http.post<APIResponse<Attendance>>(`${this.apiUrl}/check-in`, request);
  }

  checkOut(request: AttendanceCheckOutRequest = {}): Observable<APIResponse<Attendance>> {
    return this.http.post<APIResponse<Attendance>>(`${this.apiUrl}/check-out`, request);
  }

  getToday(): Observable<APIResponse<Attendance>> {
    return this.http.get<APIResponse<Attendance>>(`${this.apiUrl}/today`);
  }

  search(request: AttendanceSearchRequest): Observable<APIResponse<PagedData<Attendance>>> {
    return this.http.post<APIResponse<PagedData<Attendance>>>(`${this.apiUrl}/search`, request);
  }

  markAttendance(request: AttendanceManualMarkRequest): Observable<APIResponse<Attendance>> {
    return this.http.post<APIResponse<Attendance>>(`${this.apiUrl}/manual`, request);
  }
}
