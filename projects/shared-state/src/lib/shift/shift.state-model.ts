import { PagedData, Shift, ShiftSearchRequest } from 'shared-api';

export interface ShiftStateModel {
  shifts: PagedData<Shift>;
  selectedShift: Shift | null;
  filter: ShiftSearchRequest;

  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const shiftStateDefault: ShiftStateModel = {
  shifts: {items: [], pageNumber: 1, pageSize: 10, totalPages: 0, totalRecords: 0},
  selectedShift: null,
  filter: {pageNumber: 1, pageSize: 10},
  isLoading: false,
  isSaving: false,
  error: null,
}