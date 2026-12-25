import { InjectionToken } from '@angular/core';

export interface TooltipConfig {
  showDelay: number;
  hideDelay: number;
  position: 'top' | 'bottom' | 'left' | 'right';
  offset: number;
}

export const DEFAULT_TOOLTIP_CONFIG: TooltipConfig = {
  showDelay: 150,
  hideDelay: 0,
  position: 'top',
  offset: 6
};

export const TOOLTIP_CONFIG = new InjectionToken<TooltipConfig>('TOOLTIP_CONFIG', {
  factory: () => DEFAULT_TOOLTIP_CONFIG
});