import { Injectable, inject } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { catchError, finalize, tap, throwError } from 'rxjs';
import { APIResponse, ShiftChangeRequestService } from 'shared-api';
import { ShiftChangeRequestActions } from './shift-change-request.actions';
import { ShiftChangeRequestStateModel, shiftRequestChangeStateDefault } from './shift-change-request.state-model';



@State<ShiftChangeRequestStateModel>({
  name: 'shiftChangeRequest',
  defaults: shiftRequestChangeStateDefault,
})
@Injectable()
export class ShiftChangeRequestState {
  private readonly service = inject(ShiftChangeRequestService);

  @Action(ShiftChangeRequestActions.Create)
  create(
    ctx: StateContext<ShiftChangeRequestStateModel>,
    { payload }: ShiftChangeRequestActions.Create,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.service.create(payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if(!response.data) {
          ctx.patchState({
            error: this.getErrorMessage(response.message),
          });
          return;
        }
        ctx.patchState({
          myRequests: [response.data, ...ctx.getState().myRequests],
        });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(ShiftChangeRequestActions.GetMyRequests)
  getMyRequests(ctx: StateContext<ShiftChangeRequestStateModel>) {
    ctx.patchState({ isLoading: true, error: null });

    return this.service.getMyRequests().pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if(!response.data) {
          ctx.patchState({
            error: this.getErrorMessage(response.message),
          });
          return;
        }
        ctx.patchState({ myRequests: response.data ?? [] });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(ShiftChangeRequestActions.Search)
  search(
    ctx: StateContext<ShiftChangeRequestStateModel>,
    { payload }: ShiftChangeRequestActions.Search,
  ) {
    ctx.patchState({ isLoading: true, error: null });

    return this.service.search(payload).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        // if(!response.data) {
        //   ctx.patchState({
        //     error: this.getErrorMessage(response.message),
        //   });
        //   return;
        // }
        ctx.patchState({ requests: response.data ?? [] });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isLoading: false })),
    );
  }

  @Action(ShiftChangeRequestActions.Approve)
  approve(
    ctx: StateContext<ShiftChangeRequestStateModel>,
    { id, payload }: ShiftChangeRequestActions.Approve,
  ) {
    return this.review(ctx, () => this.service.approve(id, payload));
  }

  @Action(ShiftChangeRequestActions.Reject)
  reject(
    ctx: StateContext<ShiftChangeRequestStateModel>,
    { id, payload }: ShiftChangeRequestActions.Reject,
  ) {
    return this.review(ctx, () => this.service.reject(id, payload));
  }

  private review(
    ctx: StateContext<ShiftChangeRequestStateModel>,
    request: () => ReturnType<ShiftChangeRequestService['approve']>,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return request().pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if(!response.data) {
          ctx.patchState({
            error: this.getErrorMessage(response.message),
          });
          return;
        }
        const updated = response.data;
        ctx.patchState({
          requests: ctx.getState().requests.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(ShiftChangeRequestActions.Cancel)
  cancel(
    ctx: StateContext<ShiftChangeRequestStateModel>,
    { id }: ShiftChangeRequestActions.Cancel,
  ) {
    ctx.patchState({ isSaving: true, error: null });

    return this.service.cancel(id).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if(!response.data) {
          ctx.patchState({
            error: this.getErrorMessage(response.message),
          });
          return;
        }
        const updated = response.data;

        ctx.patchState({
          myRequests: ctx.getState().myRequests.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        });
      }),
      catchError((error) => this.handleError(ctx, error)),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(ShiftChangeRequestActions.Clear)
  clear(ctx: StateContext<ShiftChangeRequestStateModel>) {
    ctx.setState({
      myRequests: [],
      requests: [],
      isLoading: false,
      isSaving: false,
      error: null,
    });
  }

  private handleError(ctx: StateContext<ShiftChangeRequestStateModel>, error: unknown) {
    ctx.patchState({ error: this.getErrorMessage(error) });
    return throwError(() => error);
  }
  
  private ensureSuccess<T>(response: APIResponse<T>): void {
    if (!response.isSuccess) {
      const message = Array.isArray(response.message) ? response.message.join(', ') : response.message;
      throw new Error(message || 'Request failed.');
    }
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong.';
  }
}