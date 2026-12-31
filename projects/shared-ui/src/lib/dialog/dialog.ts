import { ComponentPortal } from '@angular/cdk/portal';
import { inject, Injector, Service, Type } from '@angular/core';
import { DialogRef } from './dialog-ref';
import { DEFAULT_DIALOG_CONFIG, DIALOG_CONFIG, DIALOG_DATA, DialogConfig } from './dialog.config';
import { Overlay, OverlayConfig } from '@angular/cdk/overlay';

@Service()
export class Dialog {
  private overlay = inject(Overlay);
  private injector = inject(Injector);
  private globalConfig = inject(DIALOG_CONFIG, { optional: true }) ?? DEFAULT_DIALOG_CONFIG;

  open<T, D = any, R = any>(
    component: Type<T>,
    config?: DialogConfig<D>
  ): DialogRef<R> {
    const mergedConfig: DialogConfig = { ...this.globalConfig, ...config };

    // 1. Position Strategy (Center on Screen)
    const positionStrategy = this.overlay
      .position()
      .global()
      .centerHorizontally()
      .centerVertically();

    // 2. Overlay Configuration
    const overlayConfig = new OverlayConfig({
      positionStrategy,
      hasBackdrop: mergedConfig.hasBackdrop,
      backdropClass: mergedConfig.backdropClass,
      panelClass: [
        'cdk-dialog-container',
        ...(Array.isArray(mergedConfig.panelClass)
          ? mergedConfig.panelClass
          : mergedConfig.panelClass ? [mergedConfig.panelClass] : []),
      ],
      width: mergedConfig.width,
      height: mergedConfig.height,
      minWidth: mergedConfig.minWidth,
      minHeight: mergedConfig.minHeight,
      maxWidth: mergedConfig.maxWidth,
      maxHeight: mergedConfig.maxHeight,
      scrollStrategy: this.overlay.scrollStrategies.block(),
    });

    const overlayRef = this.overlay.create(overlayConfig);
    const dialogRef = new DialogRef<R>(overlayRef);

    // 3. Custom Injector to pass DIALOG_DATA and DialogRef to component
    const customInjector = Injector.create({
      parent: this.injector,
      providers: [
        { provide: DialogRef, useValue: dialogRef },
        { provide: DIALOG_DATA, useValue: mergedConfig.data },
      ],
    });

    // 4. Attach Component Portal
    const portal = new ComponentPortal(component, null, customInjector);
    overlayRef.attach(portal);

    // 5. Handle Backdrop Clicks & Escape Key
    if (!mergedConfig.disableClose) {
      overlayRef.backdropClick().subscribe(() => dialogRef.close());
      overlayRef.keydownEvents().subscribe((event) => {
        if (event.key === 'Escape') {
          dialogRef.close();
        }
      });
    }

    return dialogRef;
  }
}
