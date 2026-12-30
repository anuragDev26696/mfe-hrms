import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { APIResponse, AttendanceRequest, AttendanceRequestService, PagedData } from 'shared-api';
import { catchError, finalize, Observable, tap, throwError } from 'rxjs';
import { AttendanceRequestActions } from './attendance-request.actions';
import { AttendanceRequestStateModel, attendanceRequestStateDefaults } from './attendance-request.state-model';

@State<AttendanceRequestStateModel>({
  name: 'attendanceRequest',
  defaults: attendanceRequestStateDefaults,
})
@Injectable()
export class AttendanceRequestState {
  private readonly requestService = inject(AttendanceRequestService);

  @Action(AttendanceRequestActions.Search)
  search(
    ctx: StateContext<AttendanceRequestStateModel>,
    action: AttendanceRequestActions.Search,
  ): Observable<APIResponse<PagedData<AttendanceRequest>>> {
    ctx.patchState({
      filter: action.payload,
      isLoading: true,
      error: null,
    });

    return this.requestService.search(action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Attendance request search response was empty.');
        }
        ctx.patchState({ requests: response.data });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(AttendanceRequestActions.GetById)
  getById(
    ctx: StateContext<AttendanceRequestStateModel>,
    action: AttendanceRequestActions.GetById,
  ): Observable<APIResponse<AttendanceRequest>> {
    ctx.patchState({
      isDetailsLoading: true,
      error: null,
    });

    return this.requestService.getById(action.id).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Attendance request was not found.');
        }
        ctx.patchState({ selectedRequest: response.data });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isDetailsLoading: false })),
    );
  }

  @Action(AttendanceRequestActions.Create)
  create(
    ctx: StateContext<AttendanceRequestStateModel>,
    action: AttendanceRequestActions.Create,
  ): Observable<APIResponse<AttendanceRequest>> {
    ctx.patchState({ isSaving: true, error: null });

    return this.requestService.create(action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Attendance request response was empty.');
        }
        ctx.patchState({ selectedRequest: response.data });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
      tap(() => ctx.dispatch(new AttendanceRequestActions.Search(ctx.getState().filter))),
    );
  }

  @Action(AttendanceRequestActions.Approve)
  approve(
    ctx: StateContext<AttendanceRequestStateModel>,
    action: AttendanceRequestActions.Approve,
  ): Observable<APIResponse<AttendanceRequest>> {
    ctx.patchState({
      reviewingRequestId: action.id,
      error: null,
    });

    return this.requestService.approve(action.id, action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Attendance request response was empty.');
        }
        ctx.patchState({ selectedRequest: response.data });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ reviewingRequestId: null })),
      tap(() => ctx.dispatch(new AttendanceRequestActions.Search(ctx.getState().filter))),
    );
  }

  @Action(AttendanceRequestActions.Reject)
  reject(
    ctx: StateContext<AttendanceRequestStateModel>,
    action: AttendanceRequestActions.Reject,
  ): Observable<APIResponse<AttendanceRequest>> {
    ctx.patchState({
      reviewingRequestId: action.id,
      error: null,
    });

    return this.requestService.reject(action.id, action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Attendance request response was empty.');
        }
        ctx.patchState({ selectedRequest: response.data });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ reviewingRequestId: null })),
      tap(() => ctx.dispatch(new AttendanceRequestActions.Search(ctx.getState().filter))),
    );
  }

  @Action(AttendanceRequestActions.ClearSelected)
  clearSelected(ctx: StateContext<AttendanceRequestStateModel>): void {
    ctx.patchState({
      selectedRequest: null,
      error: null,
    });
  }

  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private handleError(ctx: StateContext<AttendanceRequestStateModel>, error: unknown): Observable<never> {
    const message = error instanceof Error ? error.message : 'Something went wrong.';
    ctx.patchState({ error: message });
    return throwError(() => error);
  }
}