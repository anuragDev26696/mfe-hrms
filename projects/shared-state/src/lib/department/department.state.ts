import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { catchError, finalize, switchMap, tap, throwError } from 'rxjs';

import { APIResponse, DepartmentService } from 'shared-api';
import { DepartmentActions } from './department.actions';
import { DepartmentStateModel, departmentStateDefaults} from './department.state-model';

@State<DepartmentStateModel>({
  name: 'department',
  defaults: departmentStateDefaults,
})
@Injectable()
export class DepartmentState {
  private readonly departmentService = inject(DepartmentService);

  @Action(DepartmentActions.Search)
  search(ctx: StateContext<DepartmentStateModel>, { request }: DepartmentActions.Search) {
    ctx.patchState({
      isLoading: true,
      error: null,
      filter: request,
    });

    return this.departmentService.search(request).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Department list data is missing.');
        }

        ctx.patchState({
          departments: response.data,
          isLoading: false,
          error: null,
        });
      }),
      catchError((error: unknown) => {
        ctx.patchState({
          isLoading: false,
          error: this.getErrorMessage(error),
        });
        return throwError(() => error);
      })
    );
  }

  @Action(DepartmentActions.GetById)
  getById(ctx: StateContext<DepartmentStateModel>, { id }: DepartmentActions.GetById) {
    ctx.patchState({
      isLoading: true,
      error: null,
      selectedDepartment: null,
    });

    return this.departmentService.getById(id).pipe(
      tap((response) => {
        this.ensureSuccess(response);
        if (!response.data) {
          throw new Error('Department data is missing.');
        }

        ctx.patchState({
          selectedDepartment: response.data,
          isLoading: false,
          error: null,
        });
      }),
      catchError((error: unknown) => {
        ctx.patchState({
          isLoading: false,
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      })
    );
  }

  @Action(DepartmentActions.Create)
  create(ctx: StateContext<DepartmentStateModel>, { request }: DepartmentActions.Create) {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.departmentService.create(request).pipe(
      tap((response) => {
        this.ensureSuccess(response);

        if (!response.data) {
          throw new Error('Created department data is missing.');
        }

        ctx.patchState({
          selectedDepartment: response.data,
        });
      }),
      switchMap(() => {
        ctx.patchState({
          selectedDepartment: null,
        });

        return this.refreshDepartments(ctx);
      }),
      catchError((error: unknown) => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({
          isSaving: false,
        });
      })
    );
  }

  @Action(DepartmentActions.Update)
  update(ctx: StateContext<DepartmentStateModel>, { id, request }: DepartmentActions.Update) {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.departmentService.update(id, request).pipe(
      tap((response) => {
        this.ensureSuccess(response);

        if (!response.data) {
          throw new Error('Updated department data is missing.');
        }

        ctx.patchState({
          selectedDepartment: response.data,
        });
      }),
      switchMap(() => {
        ctx.patchState({
          selectedDepartment: null,
        });

        return this.refreshDepartments(ctx);
      }),
      catchError((error: unknown) => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({
          isSaving: false,
        });
      })
    );
  }

  @Action(DepartmentActions.Delete)
  delete(ctx: StateContext<DepartmentStateModel>, action: DepartmentActions.Delete) {
    ctx.patchState({ isSaving: true, error: null });

    return this.departmentService.delete(action.id).pipe(
      tap((response) => {
        this.ensureSuccess(response);
      }),
      switchMap(() => this.refreshDepartments(ctx)),
      catchError((error: unknown) => {
        ctx.patchState({ error: this.getErrorMessage(error) });
        return throwError(() => error);
      }),
      finalize(() => ctx.patchState({ isSaving: false })),
    );
  }

  @Action(DepartmentActions.Restore)
  restore(ctx: StateContext<DepartmentStateModel>, { id }: DepartmentActions.Restore) {
    ctx.patchState({
      restoringDepartmentId: id,
      error: null,
    });

    return this.departmentService.restore(id).pipe(
      tap((response) => {
        this.ensureSuccess(response);
      }),
      switchMap(() => this.refreshDepartments(ctx)),
      catchError((error: unknown) => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({
          restoringDepartmentId: null,
        });
      })
    );
  }

  @Action(DepartmentActions.ClearSelected)
  clearSelected(ctx: StateContext<DepartmentStateModel>) {
    ctx.patchState({
      selectedDepartment: null,
      error: null,
    });
  }

  private refreshDepartments(ctx: StateContext<DepartmentStateModel>) {
    const filter = ctx.getState().filter;
    return ctx.dispatch(new DepartmentActions.Search(filter));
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