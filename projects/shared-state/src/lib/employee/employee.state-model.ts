import { EmployeeResponse, EmployeeSearchItem, EmployeeSearchRequest, PagedData } from 'shared-api';

export interface EmployeeStateModel {
  employees: PagedData<EmployeeResponse> | null;
  selectedEmployee: EmployeeResponse | null;
  filter: EmployeeSearchRequest;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  importedCount: number | null;
  importErrors: string[];
}

export const employeeStateDefaults: EmployeeStateModel = {
  employees: null,
  selectedEmployee: null,
  filter: {},
  isLoading: false,
  isSaving: false,
  error: null,
  importedCount: null,
  importErrors: [],
};
