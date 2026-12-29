import { Selector } from '@ngxs/store';
import { EmployeeResponse, EmployeeSearchRequest, PagedData } from 'shared-api';
import { EmployeeState } from './employee.state';
import { EmployeeStateModel } from './employee.state-model';

export class EmployeeSelectors {
  @Selector([EmployeeState])
  static employees(state: EmployeeStateModel): PagedData<EmployeeResponse> | null {
    return state.employees;
  }

  @Selector([EmployeeState])
  static selectedEmployee(state: EmployeeStateModel): EmployeeResponse | null {
    return state.selectedEmployee;
  }

  @Selector([EmployeeState])
  static filter(state: EmployeeStateModel): EmployeeSearchRequest {
    return state.filter;
  }

  @Selector([EmployeeState])
  static isLoading(state: EmployeeStateModel): boolean {
    return state.isLoading;
  }

  @Selector([EmployeeState])
  static isSaving(state: EmployeeStateModel): boolean {
    return state.isSaving;
  }

  @Selector([EmployeeState])
  static error(state: EmployeeStateModel): string | null {
    return state.error;
  }

  @Selector([EmployeeState])
  static importedResult({importedCount, importErrors}: EmployeeStateModel): {importedCount: number | null, importErrors: string[]} {
    return {importedCount, importErrors};
  }
}
