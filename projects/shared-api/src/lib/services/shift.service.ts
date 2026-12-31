import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { APIResponse, PagedData } from '../models';
import { Shift, ShiftCreateRequest, ShiftSearchRequest, ShiftStatusUpdateRequest, ShiftUpdateRequest} from '../models';

@Service()
export class ShiftService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/Shift';

  search(request: ShiftSearchRequest) {
    return this.http.post<APIResponse<PagedData<Shift>>>(`${this.apiUrl}/search`, request);
  }

  getById(id: number) {
    return this.http.get<APIResponse<Shift>>(`${this.apiUrl}/${id}`);
  }

  create(request: ShiftCreateRequest) {
    return this.http.post<APIResponse<Shift>>(this.apiUrl, request);
  }

  update(id: number, request: ShiftUpdateRequest) {
    return this.http.put<APIResponse<Shift>>(`${this.apiUrl}/${id}`, request);
  }

  updateStatus(id: number, request: ShiftStatusUpdateRequest) {
    return this.http.patch<APIResponse<Shift>>(`${this.apiUrl}/${id}/status`, request);
  }
}