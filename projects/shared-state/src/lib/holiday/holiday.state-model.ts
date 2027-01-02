import { HolidayResponse } from 'shared-api';

export interface HolidayStateModel {
  holidays: HolidayResponse[];
  selectedHoliday: HolidayResponse | null;
  selectedYear: number;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const holidayStateDefaults: HolidayStateModel = {
  holidays: [],
  selectedHoliday: null,
  selectedYear: new Date().getFullYear(),
  isLoading: false,
  isSaving: false,
  error: null,
};