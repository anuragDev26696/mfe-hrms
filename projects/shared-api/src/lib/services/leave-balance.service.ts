import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse, PagedData, LeaveBalanceSearchRequest, LeaveBalanceResponse } from '../models';

@Service()
export class LeaveBalanceService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/leavebalance';

  search(request: LeaveBalanceSearchRequest): Observable<APIResponse<PagedData<LeaveBalanceResponse>>> {
    return this.http.post<APIResponse<PagedData<LeaveBalanceResponse>>>(
      `${this.endpoint}/search`,
      request,
    );
  }

  generateAnnualBalances(year: number): Observable<APIResponse<number | null>> {
    return this.http.post<APIResponse<number | null>>(
      `${this.endpoint}/generate/${year}`,
      {},
    );
  }
}