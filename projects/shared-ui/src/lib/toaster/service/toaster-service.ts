import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { inject, Service, signal } from '@angular/core';
import { TOASTER_DEFAULT_OPTIONS } from '../toaster.config';
import { Toast, ToastConfig, ToastPosition } from '../toast.model';
import { ComponentPortal } from '@angular/cdk/portal';
import { ToasterContainer } from '../toaster-container/toaster-container';

@Service()
export class ToasterService {
  private readonly overlay = inject(Overlay);
  private readonly defaultOptions = inject(TOASTER_DEFAULT_OPTIONS);

  private overlayRef: OverlayRef | null = null;

  private readonly toastList = signal<Toast[]>([]);
  readonly toasts = this.toastList.asReadonly();

  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 0;

  private readonly defaults: Required<Pick<ToastConfig, | 'duration' | 'horizontalPosition' | 'verticalPosition' | 'dismissible' | 'politeness'>> = {
    duration: 5000,
    horizontalPosition: 'end',
    verticalPosition: 'top',
    dismissible: true,
    politeness: 'polite',
  };

  show(message: string, config: ToastConfig = {}): number {
    const options = {
      ...this.defaults,
      ...this.defaultOptions,
      ...config,
    };

    const toast: Toast = {
      id: ++this.nextId,
      message,
      type: options.type ?? 'info',
      duration: options.duration,
      horizontalPosition: options.horizontalPosition,
      verticalPosition: options.verticalPosition,
      dismissible: options.dismissible,
      backgroundColor: options.backgroundColor,
      foregroundColor: options.foregroundColor,
      panelClass: options.panelClass,
      data: options.data,
      announcementMessage: options.announcementMessage,
      politeness: options.politeness,
    };

    this.attachOverlay();
    this.toastList.update((toasts) => [...toasts, toast]);
    this.startTimer(toast);
    return toast.id;
  }

  success(message: string, config: ToastConfig = {}): number {
    return this.show(message, {
      ...config,
      type: 'success',
    });
  }

  warn(message: string, config: ToastConfig = {}): number {
    return this.show(message, {
      ...config,
      type: 'warning',
    });
  }

  warning(message: string, config: ToastConfig = {}): number {
    return this.warn(message, config);
  }

  error(message: string, config: ToastConfig = {}): number {
    return this.show(message, {
      ...config,
      type: 'error',
    });
  }

  info(message: string, config: ToastConfig = {}): number {
    return this.show(message, {
      ...config,
      type: 'info',
    });
  }

  dismiss(id: number): void {
    this.clearTimer(id);
    this.toastList.update((toasts) => toasts.filter((toast) => toast.id !== id));
    this.removeOverlay();
  }

  clear(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
    this.toastList.set([]);
    this.removeOverlay();
  }

  getByPosition(position: ToastPosition): Toast[] {
    return this.toastList().filter((toast) => {
      const toastPosition = `${toast.verticalPosition}-${toast.horizontalPosition}`;
      return toastPosition === position;
    });
  }

  private startTimer(toast: Toast): void {
    if (toast.duration <= 0) return;
    const timer = setTimeout(() => {
      this.dismiss(toast.id);
    }, toast.duration);
    this.timers.set(toast.id, timer);
  }

  private clearTimer(id: number): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
  }

  private attachOverlay(): void {
    if (!this.overlayRef) {
      this.overlayRef = this.overlay.create({
        positionStrategy: this.overlay.position().global().top('0').left('0'),
        width: '100vw',
        height: '100vh',
        hasBackdrop: false,
        panelClass: 'app-toaster-overlay-pane',
        scrollStrategy: this.overlay.scrollStrategies.noop(),
      });

      this.overlayRef.overlayElement.style.pointerEvents = 'none';
      this.overlayRef.overlayElement.style.maxWidth = 'none';
      this.overlayRef.overlayElement.style.maxHeight = 'none';
    }

    if (!this.overlayRef.hasAttached()) {
      this.overlayRef.attach(new ComponentPortal(ToasterContainer));
    }
  }

  private removeOverlay(): void {
    if(!this.toastList().length) {
      this.overlayRef?.dispose();
      this.overlayRef = null;
    }
  }
}
