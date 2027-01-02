import { Selector } from '@ngxs/store';
import { HolidayState } from './holiday.state';
import { HolidayStateModel } from './holiday.state-model';
import { HolidayResponse } from 'shared-api';

export class HolidaySelectors {
  @Selector([HolidayState])
  static holidays(state: HolidayStateModel): HolidayResponse[] {
    return state.holidays;
  }

  @Selector([HolidayState])
  static selectedHoliday(
    state: HolidayStateModel,
  ): HolidayResponse | null {
    return state.selectedHoliday;
  }

  @Selector([HolidayState])
  static selectedYear(state: HolidayStateModel): number {
    return state.selectedYear;
  }

  @Selector([HolidayState])
  static isLoading(state: HolidayStateModel): boolean {
    return state.isLoading;
  }

  @Selector([HolidayState])
  static isSaving(state: HolidayStateModel): boolean {
    return state.isSaving;
  }

  @Selector([HolidayState])
  static error(state: HolidayStateModel): string | null {
    return state.error;
  }
}