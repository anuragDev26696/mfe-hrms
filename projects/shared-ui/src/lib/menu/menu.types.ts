import { ConnectedPosition } from '@angular/cdk/overlay';

export type MenuXPosition = 'before' | 'after';
export type MenuYPosition = 'above' | 'below';
export type MenuItemColor = | 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
export type MenuAlignment = 'start' | 'center' | 'end';

export interface MenuPositionOptions {
  xPosition: MenuXPosition;
  yPosition: MenuYPosition;
  overlapTrigger: boolean;
}

export interface MenuConfig extends MenuPositionOptions {
  hasBackdrop: boolean;
  backdropClass: string;
  panelClass: string | string[];
  closeOnOutsideClick: boolean;
  restoreFocus: boolean;
}

export interface MenuItemOptions {
  disabled: boolean;
  color: MenuItemColor;
  inset: boolean;
}

export const DEFAULT_MENU_CONFIG: MenuConfig = {
  xPosition: 'after',
  yPosition: 'below',
  overlapTrigger: false,
  hasBackdrop: false,
  backdropClass: '',
  panelClass: '',
  closeOnOutsideClick: true,
  restoreFocus: true,
};

export type MenuPositions = ConnectedPosition[];