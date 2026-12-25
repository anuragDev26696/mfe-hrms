
import { InjectionToken, Provider } from '@angular/core';
import { ToastConfig } from './toast.model';

export const TOASTER_DEFAULT_OPTIONS = new InjectionToken<ToastConfig>(
    'TOASTER_DEFAULT_OPTIONS',
    { factory: () => ({}) }
);

export function provideToaster(config: ToastConfig = {}): Provider {
  return {
    provide: TOASTER_DEFAULT_OPTIONS,
    useValue: config,
  };
}
