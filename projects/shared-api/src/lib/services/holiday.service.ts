import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { APIResponse } from '../models/api.model';
import { HolidayRequest, HolidayResponse } from '../models/holiday.model';

@Service()
export class HolidayService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/holiday';

  getByYear(year: number): Observable<APIResponse<HolidayResponse[]>> {
    return this.http.get<APIResponse<HolidayResponse[]>>(`${this.endpoint}?year=${year}`);
  }

  getById(id: number): Observable<APIResponse<HolidayResponse>> {
    return this.http.get<APIResponse<HolidayResponse>>(`${this.endpoint}/${id}`);
  }

  create(request: HolidayRequest): Observable<APIResponse<HolidayResponse>> {
    return this.http.post<APIResponse<HolidayResponse>>(this.endpoint, request);
  }

  update(id: number, request: HolidayRequest): Observable<APIResponse<HolidayResponse>> {
    return this.http.put<APIResponse<HolidayResponse>>(`${this.endpoint}/${id}`, request);
  }

  delete(id: number): Observable<APIResponse<number | null>> {
    return this.http.delete<APIResponse<number | null>>(`${this.endpoint}/${id}`);
  }
}