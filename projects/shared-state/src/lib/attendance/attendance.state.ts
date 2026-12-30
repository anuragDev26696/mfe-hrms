import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { APIResponse, Attendance, AttendanceService, PagedData } from 'shared-api';
import { catchError, finalize, Observable, tap, throwError } from 'rxjs';
import { AttendanceActions } from './attendance.actions';
import { AttendanceStateModel, attendanceStateDefaults } from './attendance.state-model';

@State<AttendanceStateModel>({
  name: 'attendance',
  defaults: attendanceStateDefaults,
})
@Injectable()
export class AttendanceState {
  private readonly attendanceService = inject(AttendanceService);

  @Action(AttendanceActions.GetToday)
  getToday(ctx: StateContext<AttendanceStateModel>): Observable<APIResponse<Attendance | null>> {
    ctx.patchState({
      isTodayLoading: true,
      error: null,
    });

    return this.attendanceService.getToday().pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({ today: response.data ?? null });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isTodayLoading: false })),
    );
  }

  @Action(AttendanceActions.CheckIn)
  checkIn(
    ctx: StateContext<AttendanceStateModel>,
    action: AttendanceActions.CheckIn,
  ): Observable<APIResponse<Attendance>> {
    ctx.patchState({ isSaving: true, error: null });

    return this.attendanceService.checkIn(action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Attendance response was empty.');
        }
        ctx.patchState({
          today: response.data,
          selectedAttendance: response.data,
        });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(AttendanceActions.CheckOut)
  checkOut(
    ctx: StateContext<AttendanceStateModel>,
    action: AttendanceActions.CheckOut,
  ): Observable<APIResponse<Attendance>> {
    ctx.patchState({ isSaving: true, error: null });

    return this.attendanceService.checkOut(action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Attendance response was empty.');
        }
        ctx.patchState({
          today: response.data,
          selectedAttendance: response.data,
        });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(AttendanceActions.Search)
  search(
    ctx: StateContext<AttendanceStateModel>,
    action: AttendanceActions.Search,
  ): Observable<APIResponse<PagedData<Attendance>>> {
    ctx.patchState({
      filter: action.payload,
      isLoading: true,
      error: null,
    });

    return this.attendanceService.search(action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Attendance search response was empty.');
        }
        ctx.patchState({ attendances: response.data });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(AttendanceActions.MarkAttendance)
  markAttendance(
    ctx: StateContext<AttendanceStateModel>,
    action: AttendanceActions.MarkAttendance,
  ): Observable<APIResponse<Attendance>> {
    ctx.patchState({ isSaving: true, error: null });

    return this.attendanceService.markAttendance(action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Attendance response was empty.');
        }
        ctx.patchState({
          selectedAttendance: response.data,
        });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
      tap(() => ctx.dispatch(new AttendanceActions.Search(ctx.getState().filter))),
    );
  }

  @Action(AttendanceActions.ClearSelected)
  clearSelected(ctx: StateContext<AttendanceStateModel>): void {
    ctx.patchState({
      selectedAttendance: null,
      error: null,
    });
  }

  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private handleError(ctx: StateContext<AttendanceStateModel>, error: unknown): Observable<never> {
    const message = error instanceof Error ? error.message : 'Something went wrong.';
    ctx.patchState({ error: message });
    return throwError(() => error);
  }
}