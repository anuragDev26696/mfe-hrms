import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Department, DepartmentRequest, DepartmentSearchDto, APIResponse, PagedData } from '../models';

@Service()
export class DepartmentService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/department';

  search(request: DepartmentSearchDto): Observable<APIResponse<PagedData<Department>>> {
    return this.http.post<APIResponse<PagedData<Department>>>(`${this.endpoint}/search`,request);
  }

  getById(id: number): Observable<APIResponse<Department>> {
    return this.http.get<APIResponse<Department>>(`${this.endpoint}/${id}`);
  }

  create(request: DepartmentRequest): Observable<APIResponse<Department>> {
    return this.http.post<APIResponse<Department>>(this.endpoint, request);
  }

  update(id: number, request: DepartmentRequest): Observable<APIResponse<Department>> {
    return this.http.put<APIResponse<Department>>(`${this.endpoint}/${id}`, request);
  }

  delete(id: number): Observable<APIResponse<boolean>> {
    return this.http.delete<APIResponse<boolean>>(`${this.endpoint}/${id}`);
  }

  restore(id: number): Observable<APIResponse<boolean>> {
    return this.http.patch<APIResponse<boolean>>(`${this.endpoint}/${id}/restore`, {});
  }
}
