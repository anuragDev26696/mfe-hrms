
import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { EmployeeStateActions } from './employee.actions';

export interface EmployeeStateModel {
  employeeId: string | null;
}

@State<EmployeeStateModel>({
  name: 'employee',
  defaults: {
    employeeId: null,
  },
})
@Injectable()
export class EmployeeState {
  @Selector()
  static state(state: EmployeeStateModel) {
    return state;
  }

  @Selector()
  static employeeId(state: EmployeeStateModel) {
    return state.employeeId;
  }

  @Action(EmployeeStateActions.SetEmployeeId)
  setEmployeeId(ctx: StateContext<EmployeeStateModel>, action: EmployeeStateActions.SetEmployeeId): void {
    ctx.patchState({
      employeeId: action.id,
    });
  }
}
