
import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APIResponse } from '../models/api.model';

@Service()
export class LeaveCreditService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/leavebalance/credits';

  processYearlyCredits(year: number): Observable<APIResponse<number>> {
    return this.http.post<APIResponse<number>>(`${this.endpoint}/yearly`, { year });
  }

  processMonthlyCredits(year: number, month: number): Observable<APIResponse<number>> {
    return this.http.post<APIResponse<number>>(`${this.endpoint}/monthly`, { year, month });
  }
}
