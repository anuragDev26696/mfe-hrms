import { InjectionToken } from '@angular/core';
import { OptionGroupConfig, OptionParent } from './select.types';

export const OPTION_PARENT = new InjectionToken<OptionParent>('OPTION_PARENT');
export const OPTION_GROUP = new InjectionToken<OptionGroupConfig>('OPTION_GROUP');