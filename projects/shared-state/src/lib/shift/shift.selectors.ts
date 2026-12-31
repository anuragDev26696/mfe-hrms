import { Selector } from '@ngxs/store';
import { ShiftState } from './shift.state';
import { ShiftStateModel } from './shift.state-model';
import { PagedData, Shift, ShiftSearchRequest } from 'shared-api';

export class ShiftSelectors {
  @Selector([ShiftState])
  static shifts(state: ShiftStateModel): PagedData<Shift> {
    return state.shifts;
  }

  @Selector([ShiftState])
  static selectedShift(state: ShiftStateModel): Shift | null {
    return state.selectedShift;
  }

  @Selector([ShiftState])
  static filter(state: ShiftStateModel): ShiftSearchRequest {
    return state.filter;
  }

  @Selector([ShiftState])
  static isLoading(state: ShiftStateModel): boolean {
    return state.isLoading;
  }

  @Selector([ShiftState])
  static isSaving(state: ShiftStateModel): boolean {
    return state.isSaving;
  }

  @Selector([ShiftState])
  static error(state: ShiftStateModel): string | null {
    return state.error;
  }
}