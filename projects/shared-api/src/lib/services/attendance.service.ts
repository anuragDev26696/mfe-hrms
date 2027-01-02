import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse, PagedData } from '../models';
import { Attendance, AttendanceCheckInRequest, AttendanceCheckOutRequest, AttendanceDashboard, AttendanceManualMarkRequest, AttendanceMonthlySummary, AttendanceMonthlySummarySearchRequest, AttendanceReportItem, AttendanceReportSearchRequest, AttendanceSearchRequest } from '../models/attendance.model';

@Service()
export class AttendanceService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/attendance';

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

  getDashboard(date: string): Observable<APIResponse<AttendanceDashboard>> {
    return this.http.get<APIResponse<AttendanceDashboard>>(
      `${this.apiUrl}/dashboard?date=${encodeURIComponent(date)}`,
    );
  }

  getReport(request: AttendanceReportSearchRequest): Observable<APIResponse<PagedData<AttendanceReportItem>>> {
    return this.http.post<APIResponse<PagedData<AttendanceReportItem>>>(`${this.apiUrl}/report`, request);
  }

  getMonthlySummary(request: AttendanceMonthlySummarySearchRequest): Observable<APIResponse<PagedData<AttendanceMonthlySummary>>> {
    return this.http.post<APIResponse<PagedData<AttendanceMonthlySummary>>>(`${this.apiUrl}/monthly-summary`, request);
  }
}
