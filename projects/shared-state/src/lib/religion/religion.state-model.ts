import { ReligionResponse } from 'shared-api';

export interface ReligionStateModel {
  religions: ReligionResponse[];
  selectedReligion: ReligionResponse | null;
  includeInactive: boolean;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export const religionStateDefaults: ReligionStateModel = {
  religions: [],
  selectedReligion: null,
  includeInactive: false,
  isLoading: false,
  isSaving: false,
  error: null,
};