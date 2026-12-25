import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export interface FormFieldControl<T = unknown> {
  id: string;
  value: T | null;
  focused: boolean;
  empty: boolean;
  required: boolean;
  readonly: boolean;
  disabled: boolean;
  errorState: boolean;
  stateChanges: Observable<void>;
  focus?(): void;
}

export const FORM_FIELD_CONTROL = new InjectionToken<FormFieldControl>('FORM_FIELD_CONTROL');
