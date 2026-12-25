import { InjectionToken } from '@angular/core';

export interface DialogConfig<D = any> {
  data?: D;
  width?: string;
  height?: string;
  minWidth?: string;
  minHeight?: string;
  maxWidth?: string;
  maxHeight?: string;
  hasBackdrop?: boolean;
  backdropClass?: string;
  panelClass?: string | string[];
  disableClose?: boolean;
}

export const DEFAULT_DIALOG_CONFIG: DialogConfig = {
  width: 'auto',
  maxWidth: '32rem', // Equivalent to max-w-lg in Tailwind
  hasBackdrop: true,
  backdropClass: 'bg-slate-900/50',
  disableClose: false,
};

export const DIALOG_DATA = new InjectionToken<any>('DIALOG_DATA');
export const DIALOG_CONFIG = new InjectionToken<DialogConfig>('DIALOG_CONFIG', {
  factory: () => DEFAULT_DIALOG_CONFIG,
});