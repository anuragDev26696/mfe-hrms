export type ToastType = | 'default' | 'success' | 'warning' | 'error' | 'info';
export type ToastHorizontalPosition = | 'start' | 'center' | 'end' | 'left' | 'right';
export type ToastVerticalPosition = 'top' | 'bottom';
export type ToastPosition = `${ToastVerticalPosition}-${ToastHorizontalPosition}`;

export type ToastConfig = Partial<Omit<Toast, 'id'|'message'>>;

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
  duration: number;
  horizontalPosition: ToastHorizontalPosition;
  verticalPosition: ToastVerticalPosition;
  dismissible: boolean;
  backgroundColor?: string;
  foregroundColor?: string;
  panelClass?: string | string[];
  data?: unknown;
  announcementMessage?: string;
  politeness: 'polite' | 'assertive';
}

export interface ToastGroup {
  key: string;
  horizontalPosition: ToastHorizontalPosition;
  verticalPosition: ToastVerticalPosition;
  toasts: Toast[];
}
