import { Selector } from '@ngxs/store';
import { ReligionResponse } from 'shared-api';
import { ReligionState } from './religion.state';
import { ReligionStateModel } from './religion.state-model';

export class ReligionSelectors {
  @Selector([ReligionState])
  static religions(state: ReligionStateModel): ReligionResponse[] {
    return state.religions;
  }

  @Selector([ReligionState])
  static selectedReligion(state: ReligionStateModel): ReligionResponse | null {
    return state.selectedReligion;
  }

  @Selector([ReligionState])
  static includeInactive(state: ReligionStateModel): boolean {
    return state.includeInactive;
  }

  @Selector([ReligionState])
  static isLoading(state: ReligionStateModel): boolean {
    return state.isLoading;
  }

  @Selector([ReligionState])
  static isSaving(state: ReligionStateModel): boolean {
    return state.isSaving;
  }

  @Selector([ReligionState])
  static error(state: ReligionStateModel): string | null {
    return state.error;
  }
}