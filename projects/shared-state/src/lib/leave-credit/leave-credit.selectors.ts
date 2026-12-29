import { Selector } from '@ngxs/store';
import { LeaveCreditState } from './leave-credit.state';
import { LeaveCreditStateModel } from './leave-credit.state-model';

export class LeaveCreditSelectors {
  @Selector([LeaveCreditState])
  static isProcessing(state: LeaveCreditStateModel): boolean {
    return state.isProcessing;
  }

  @Selector([LeaveCreditState])
  static processedCount(state: LeaveCreditStateModel): number | null {
    return state.processedCount;
  }

  @Selector([LeaveCreditState])
  static error(state: LeaveCreditStateModel): string | null {
    return state.error;
  }
}