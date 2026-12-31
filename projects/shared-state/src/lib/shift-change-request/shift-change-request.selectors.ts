import { Selector } from '@ngxs/store';
import { ShiftChangeRequestState } from './shift-change-request.state';
import { ShiftChangeRequest } from 'shared-api';
import { ShiftChangeRequestStateModel } from './shift-change-request.state-model';

export class ShiftChangeRequestSelectors {
  
  @Selector([ShiftChangeRequestState])
  static myRequests(state: ShiftChangeRequestStateModel): ShiftChangeRequest[] {
    return state.myRequests;
  }

  @Selector([ShiftChangeRequestState])
  static requests(state: ShiftChangeRequestStateModel): ShiftChangeRequest[] {
    return state.requests;
  }

  @Selector([ShiftChangeRequestState])
  static isLoading(state: ShiftChangeRequestStateModel): boolean {
    return state.isLoading;
  }

  @Selector([ShiftChangeRequestState])
  static isSaving(state: ShiftChangeRequestStateModel) {
    return state.isSaving;
  }

  @Selector([ShiftChangeRequestState])
  static error(state: ShiftChangeRequestStateModel): string | null {
    return state.error;
  }
}
