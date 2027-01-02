import { Injectable, inject } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { APIResponse, HolidayResponse, HolidayService } from 'shared-api';
import { catchError, finalize, Observable, tap, throwError } from 'rxjs';
import { HolidayActions } from './holiday.actions';
import { HolidayStateModel, holidayStateDefaults } from './holiday.state-model';

@State<HolidayStateModel>({
  name: 'holiday',
  defaults: holidayStateDefaults,
})
@Injectable()
export class HolidayState {
  private readonly holidayService = inject(HolidayService);

  @Action(HolidayActions.GetByYear)
  getByYear(
    ctx: StateContext<HolidayStateModel>,
    action: HolidayActions.GetByYear,
  ): Observable<APIResponse<HolidayResponse[]>> {
    ctx.patchState({
      selectedYear: action.year,
      isLoading: true,
      error: null,
    });

    return this.holidayService.getByYear(action.year).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({
          holidays: response.data ?? [],
        });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(HolidayActions.GetById)
  getById(
    ctx: StateContext<HolidayStateModel>,
    action: HolidayActions.GetById,
  ): Observable<APIResponse<HolidayResponse>> {
    ctx.patchState({
      isLoading: true,
      error: null,
    });

    return this.holidayService.getById(action.id).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Holiday response was empty.');
        }
        ctx.patchState({
          selectedHoliday: response.data,
        });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(HolidayActions.Create)
  create(
    ctx: StateContext<HolidayStateModel>,
    action: HolidayActions.Create,
  ): Observable<APIResponse<HolidayResponse>> {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.holidayService.create(action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Holiday response was empty.');
        }
        ctx.patchState({
          selectedHoliday: response.data,
        });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
      tap(() => ctx.dispatch(
        new HolidayActions.GetByYear(ctx.getState().selectedYear),
      )),
    );
  }

  @Action(HolidayActions.Update)
  update(
    ctx: StateContext<HolidayStateModel>,
    action: HolidayActions.Update,
  ): Observable<APIResponse<HolidayResponse>> {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.holidayService.update(action.id, action.payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Holiday response was empty.');
        }
        ctx.patchState({
          selectedHoliday: response.data,
        });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
      tap(() => ctx.dispatch(
        new HolidayActions.GetByYear(ctx.getState().selectedYear),
      )),
    );
  }

  @Action(HolidayActions.Delete)
  delete(
    ctx: StateContext<HolidayStateModel>,
    action: HolidayActions.Delete,
  ): Observable<APIResponse<number | null>> {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.holidayService.delete(action.id).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        ctx.patchState({
          selectedHoliday: null,
        });
      }),
      catchError((error: unknown) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
      tap(() => ctx.dispatch(
        new HolidayActions.GetByYear(ctx.getState().selectedYear),
      )),
    );
  }

  @Action(HolidayActions.ClearSelected)
  clearSelected(ctx: StateContext<HolidayStateModel>): void {
    ctx.patchState({
      selectedHoliday: null,
      error: null,
    });
  }

  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private handleError(ctx: StateContext<HolidayStateModel>, error: unknown): Observable<never> {
    const httpError = error as {
      error?: { message?: string };
      message?: string;
    };
    const message = httpError?.error?.message || httpError?.message || 'Something went wrong.';
    ctx.patchState({ error: message });
    return throwError(() => error);
  }
}