import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { catchError, finalize, switchMap, tap, throwError } from 'rxjs';

import { APIResponse, EmployeeService } from 'shared-api';
import { EmployeeActions } from './employee.actions';
import { EmployeeStateModel, employeeStateDefaults } from './employee.state-model';

@State<EmployeeStateModel>({
  name: 'employee',
  defaults: employeeStateDefaults,
})
@Injectable()
export class EmployeeState {
  private readonly employeeService = inject(EmployeeService);
  private readonly document = inject(DOCUMENT);

  @Action(EmployeeActions.Search)
  search(
    ctx: StateContext<EmployeeStateModel>,
    { request }: EmployeeActions.Search,
  ) {
    ctx.patchState({
      isLoading: true,
      error: null,
      filter: request,
    });

    return this.employeeService.search(request).pipe(
      tap((response) => {
        this.ensureSuccess(response);

        if (!response.data) {
          throw new Error('Employee list data is missing.');
        }

        ctx.patchState({
          employees: response.data,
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
      }),
    );
  }

  @Action(EmployeeActions.GetById)
  getById(
    ctx: StateContext<EmployeeStateModel>,
    { id }: EmployeeActions.GetById,
  ) {
    ctx.patchState({
      isLoading: true,
      error: null,
      selectedEmployee: null,
    });

    return this.employeeService.getById(id).pipe(
      tap((response) => {
        this.ensureSuccess(response);

        if (!response.data) {
          throw new Error('Employee data is missing.');
        }

        ctx.patchState({
          selectedEmployee: response.data,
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
      }),
    );
  }

  @Action(EmployeeActions.Create)
  create(
    ctx: StateContext<EmployeeStateModel>,
    { request }: EmployeeActions.Create,
  ) {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.employeeService.create(request).pipe(
      tap((response) => {
        this.ensureSuccess(response);

        if (!response.data) {
          throw new Error('Created employee data is missing.');
        }

        ctx.patchState({
          selectedEmployee: response.data,
        });
      }),
      switchMap(() => this.refreshEmployees(ctx)),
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
      }),
    );
  }

  @Action(EmployeeActions.Update)
  update(ctx: StateContext<EmployeeStateModel>, { id, request }: EmployeeActions.Update) {
    ctx.patchState({
      isSaving: true,
      error: null,
    });

    return this.employeeService.update(id, request).pipe(
      tap((response) => {
        this.ensureSuccess(response);

        if (!response.data) {
          throw new Error('Updated employee data is missing.');
        }

        ctx.patchState({
          selectedEmployee: response.data,
        });
      }),
      switchMap(() => this.refreshEmployees(ctx)),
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
      }),
    );
  }

  @Action(EmployeeActions.Delete)
  delete(ctx: StateContext<EmployeeStateModel>, { id }: EmployeeActions.Delete) {
    ctx.patchState({
      error: null,
    });

    return this.employeeService.delete(id).pipe(
      tap((response) => {
        this.ensureSuccess(response);
      }),
      switchMap(() => this.refreshEmployees(ctx)),
      catchError((error: unknown) => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
    );
  }

  @Action(EmployeeActions.ChangeAccountStatus)
  changeAccountStatus(ctx: StateContext<EmployeeStateModel>, { id, request }: EmployeeActions.ChangeAccountStatus) {
    ctx.patchState({error: null});

    return this.employeeService.changeAccountStatus(id, request).pipe(
      tap((response) => {
        this.ensureSuccess(response);
      }),
      switchMap(() => this.refreshEmployees(ctx)),
      catchError((error: unknown) => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
    );
  }

  @Action(EmployeeActions.Resign)
  resign(ctx: StateContext<EmployeeStateModel>, { id, request }: EmployeeActions.Resign) {
    ctx.patchState({error: null});

    return this.employeeService.resign(id, request).pipe(
      tap((response) => {
        this.ensureSuccess(response);
      }),
      switchMap(() => this.refreshEmployees(ctx)),
      catchError((error: unknown) => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
    );
  }

  @Action(EmployeeActions.AssignRoles)
  assignRoles(ctx: StateContext<EmployeeStateModel>, { id, request }: EmployeeActions.AssignRoles) {
    ctx.patchState({error: null});

    return this.employeeService.assignRoles(id, request).pipe(
      tap((response) => {
        this.ensureSuccess(response);
      }),
      switchMap(() => this.refreshEmployees(ctx)),
      catchError((error: unknown) => {
        ctx.patchState({
          error: this.getErrorMessage(error),
        });

        return throwError(() => error);
      }),
    );
  }

  @Action(EmployeeActions.ClearSelected)
  clearSelected(ctx: StateContext<EmployeeStateModel>) {
    ctx.patchState({
      selectedEmployee: null,
      error: null,
    });
  }

  @Action(EmployeeActions.Import)
  importEmployees(ctx: StateContext<EmployeeStateModel>, action: EmployeeActions.Import) {
    ctx.patchState({ isSaving: true, error: null, importedCount: null, importErrors: [] });

    return this.employeeService.import(action.file).pipe(
      switchMap((response) => {
        this.ensureSuccess(response);

        if (!response.data) {
          throw new Error('Employee import result is missing.');
        }

        ctx.patchState({
          importedCount: response.data.importedCount,
        });

        return this.refreshEmployees(ctx);
      }),
      catchError(error => {
        const importErrors = this.getImportErrors(error);
        ctx.patchState({
          error: this.getErrorMessage(error),
          importErrors,
        });
        return throwError(() => error);
      }),
      finalize(() => {
        ctx.patchState({ isSaving: false });
      }),
    );
  }

  @Action(EmployeeActions.Export)
  exportEmployees() {
    return this.employeeService.export().pipe(
      tap((blob) => {
        const url = URL.createObjectURL(blob);
        const anchor = this.document.createElement('a');
        anchor.href = url;
        anchor.download = 'employees.xlsx';
        this.document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
      }),
      catchError((error: unknown) => {
        return throwError(() => error);
      }),
    );
  }

  private refreshEmployees(ctx: StateContext<EmployeeStateModel>) {
    const filter = ctx.getState().filter;
    return ctx.dispatch(new EmployeeActions.Search(filter));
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

  private getImportErrors(error: unknown): string[] {
    if ( typeof error === 'object' && error !== null && 'error' in error) {
      const response = error.error;
      if (
        typeof response === 'object' &&
        response !== null &&
        'data' in response &&
        Array.isArray(response.data)
      ) {
        return response.data.filter((item): item is string => typeof item === 'string');
      }
    }
    return [];
  }
}
