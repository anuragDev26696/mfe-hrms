import { Injectable, inject } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { APIResponse, ReligionResponse, ReligionService } from 'shared-api';
import { catchError, finalize, map, Observable, switchMap, tap, throwError } from 'rxjs';
import { ReligionActions } from './religion.actions';
import { ReligionStateModel, religionStateDefaults } from './religion.state-model';

@State<ReligionStateModel>({
  name: 'religion',
  defaults: religionStateDefaults,
})
@Injectable()
export class ReligionState {
  private readonly religionService = inject(ReligionService);

  @Action(ReligionActions.Load)
  load(
    ctx: StateContext<ReligionStateModel>,
    action: ReligionActions.Load,
  ): Observable<APIResponse<ReligionResponse[]>> | void {
    const current = ctx.getState();

    if (
      !action.force &&
      current.religions.length &&
      current.includeInactive === action.includeInactive
    ) {
      return;
    }

    ctx.patchState({
      isLoading: true,
      error: null,
      includeInactive: action.includeInactive,
    });

    return this.religionService.getAll(action.includeInactive).pipe(
      tap(response => {
        this.ensureSuccess(response);
        ctx.patchState({
          religions: response.data ?? [],
        });
      }),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(ReligionActions.GetById)
  getById(
    ctx: StateContext<ReligionStateModel>,
    action: ReligionActions.GetById,
  ) {
    ctx.patchState({ isLoading: true, error: null });

    return this.religionService.getById(action.id).pipe(
      tap(response => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Religion response was empty.');
        }
        ctx.patchState({ selectedReligion: response.data });
      }),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(ReligionActions.Create)
  create(
    ctx: StateContext<ReligionStateModel>,
    action: ReligionActions.Create,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.religionService.create(action.request).pipe(
      map(response => this.ensureSuccess(response)),
      switchMap(() => ctx.dispatch(new ReligionActions.Load(ctx.getState().includeInactive, true))),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(ReligionActions.Update)
  update(
    ctx: StateContext<ReligionStateModel>,
    action: ReligionActions.Update,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.religionService.update(action.id, action.request).pipe(
      map(response => this.ensureSuccess(response)),
      switchMap(() => ctx.dispatch(new ReligionActions.Load(ctx.getState().includeInactive, true))),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(ReligionActions.UpdateStatus)
  updateStatus(
    ctx: StateContext<ReligionStateModel>,
    action: ReligionActions.UpdateStatus,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.religionService.updateStatus(action.id, action.isActive).pipe(
      map(response => this.ensureSuccess(response)),
      switchMap(() => ctx.dispatch(new ReligionActions.Load(ctx.getState().includeInactive, true))),
      catchError(error => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  private ensureSuccess<T>(response: APIResponse<T>): T | null {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
    return response.data;
  }

  private handleError(ctx: StateContext<ReligionStateModel>, error: unknown): Observable<never> {
    const httpError = error as {
      error?: { message?: string | string[] };
      message?: string;
    };
    const apiMessage = httpError?.error?.message;
    const message = Array.isArray(apiMessage) ? apiMessage.join(', ') : apiMessage || httpError?.message || 'Something went wrong.';
    ctx.patchState({ error: message });
    return throwError(() => error);
  }
}
