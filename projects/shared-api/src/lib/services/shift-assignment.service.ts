import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse, EmployeeShiftAssignment, EmployeeShiftAssignmentRequest, ShiftRosterOption } from '../models';

@Service()
export class EmployeeShiftAssignmentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/employeeShiftAssignment';

  assign(request: EmployeeShiftAssignmentRequest): Observable<APIResponse<EmployeeShiftAssignment>> {
    return this.http.post<APIResponse<EmployeeShiftAssignment>>(this.baseUrl, request);
  }

  getHistory(employeeId: number): Observable<APIResponse<EmployeeShiftAssignment[]>> {
    return this.http.get<APIResponse<EmployeeShiftAssignment[]>>(`${this.baseUrl}/employee/${employeeId}/history`);
  }

  getCurrent(employeeId: number, date?: string): Observable<APIResponse<EmployeeShiftAssignment>> {
    let params = new HttpParams();
    if (date) {
      params = params.set('date', date);
    }
    return this.http.get<APIResponse<EmployeeShiftAssignment>>(`${this.baseUrl}/employee/${employeeId}/current`, { params });
  }

  getRoster(params: ShiftRosterOption): Observable<APIResponse<EmployeeShiftAssignment[]>> {
    return this.http.post<APIResponse<EmployeeShiftAssignment[]>>(`${this.baseUrl}/roster`, params);
  }
}
