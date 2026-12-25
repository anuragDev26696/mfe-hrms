import { Department, DepartmentSearchDto, PagedData } from 'shared-api';

export interface DepartmentStateModel {
  departments: PagedData<Department> | null;
  selectedDepartment: Department | null;
  filter: DepartmentSearchDto;
  isLoading: boolean;
  isSaving: boolean;
  restoringDepartmentId: number | null;
  error: string | null;
}

export const departmentStateDefaults: DepartmentStateModel = {
  departments: null,
  selectedDepartment: null,
  filter: {
    pageNumber: 1,
    pageSize: 10,
    isDeleted: false,
  },
  isLoading: false,
  isSaving: false,
  restoringDepartmentId: null,
  error: null,
};