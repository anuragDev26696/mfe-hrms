import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { APIResponse } from '../models/api.model';
import { ReligionRequest, ReligionResponse} from '../models/religion.model';

@Service()
export class ReligionService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/religion';

  getAll(includeInactive = false): Observable<APIResponse<ReligionResponse[]>> {
    return this.http.get<APIResponse<ReligionResponse[]>>(`${this.endpoint}?includeInactive=${includeInactive}`);
  }

  getById(id: number): Observable<APIResponse<ReligionResponse>> {
    return this.http.get<APIResponse<ReligionResponse>>(`${this.endpoint}/${id}`);
  }

  create(request: ReligionRequest): Observable<APIResponse<ReligionResponse>> {
    return this.http.post<APIResponse<ReligionResponse>>(
      this.endpoint,
      request,
    );
  }

  update(id: number, request: ReligionRequest): Observable<APIResponse<ReligionResponse>> {
    return this.http.put<APIResponse<ReligionResponse>>(
      `${this.endpoint}/${id}`,
      request,
    );
  }

  updateStatus(id: number, isActive: boolean): Observable<APIResponse<boolean>> {
    return this.http.patch<APIResponse<boolean>>(
      `${this.endpoint}/${id}/status?isActive=${isActive}`,
      {},
    );
  }
}
