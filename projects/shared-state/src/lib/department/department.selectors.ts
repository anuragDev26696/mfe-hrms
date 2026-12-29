import { Selector } from '@ngxs/store';

import { DepartmentStateModel } from './department.state-model';
import { DepartmentState } from './department.state';
import { Department, DepartmentSearchDto, PagedData } from 'shared-api';

export class DepartmentSelectors {
  @Selector([DepartmentState])
  static departments(state: DepartmentStateModel): PagedData<Department> | null {
    return state.departments;
  }
  @Selector([DepartmentState])
  static filters(state: DepartmentStateModel): DepartmentSearchDto {
    return state.filter;
  }

  @Selector([DepartmentState])
  static selectedDepartment(state: DepartmentStateModel): Department | null {
    return state.selectedDepartment;
  }

  @Selector([DepartmentState])
  static filter(state: DepartmentStateModel): DepartmentSearchDto {
    return state.filter;
  }

  @Selector([DepartmentState])
  static isLoading(state: DepartmentStateModel): boolean {
    return state.isLoading;
  }

  @Selector([DepartmentState])
  static isSaving(state: DepartmentStateModel): boolean {
    return state.isSaving;
  }

  @Selector([DepartmentState])
  static restoringDepartmentId(state: DepartmentStateModel): number | null {
    return state.restoringDepartmentId;
  }

  @Selector([DepartmentState])
  static error(state: DepartmentStateModel): string | null {
    return state.error;
  }
}