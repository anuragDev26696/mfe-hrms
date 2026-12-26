
import {
  Directive,
  ElementRef,
  HostBinding,
  HostListener,
  Input,
  OnDestroy,
  inject,
} from '@angular/core';
import {
  ConnectedPosition,
  Overlay,
  OverlayRef,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { Subscription } from 'rxjs';

import { Menu } from './menu';
import { MenuStack, MenuTriggerRef } from './menu-stack.service';

@Directive({
  selector: '[libMenuTriggerFor]',
  standalone: true,
  exportAs: 'libMenuTrigger',
})
export class MenuTrigger implements MenuTriggerRef, OnDestroy {
  private readonly overlay = inject(Overlay);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly menuStack = inject(MenuStack);

  private overlayRef: OverlayRef | null = null;
  private subscriptions = new Subscription();
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  private _menu: Menu | null = null;

  @Input('libMenuTriggerFor')
  set menu(value: Menu | null) {
    if (this._menu === value) {
      return;
    }

    this.closeMenu();
    this.overlayRef?.dispose();
    this.overlayRef = null;

    this._menu = value;
  }

  get menu(): Menu | null {
    return this._menu;
  }

  @Input() disabled = false;

  @HostBinding('attr.aria-haspopup')
  get ariaHaspopup(): string {
    return 'menu';
  }

  @HostBinding('attr.aria-expanded')
  get ariaExpanded(): string {
    return String(this.isOpen);
  }

  @HostBinding('attr.aria-controls')
  get ariaControls(): string | null {
    return this.isOpen ? this._menu?.id ?? null : null;
  }

  @HostBinding('attr.aria-disabled')
  get ariaDisabled(): string | null {
    return this.disabled ? 'true' : null;
  }

  get element(): HTMLElement {
    return this.elementRef.nativeElement;
  }

  get overlayElement(): HTMLElement | null {
    return this.overlayRef?.overlayElement ?? null;
  }

  get isOpen(): boolean {
    return !!this.overlayRef?.hasAttached();
  }

  get parentTrigger(): MenuTriggerRef | null {
    return this.menuStack.getParent(this);
  }

  constructor() {
    this.menuStack.register(this);
  }

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    if (this.disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    this.isOpen ? this.closeMenu() : this.openMenu();
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    if (this.disabled || !this.parentTrigger) {
      return;
    }

    this.cancelCloseTimer();
    this.openMenu();
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    if (!this.parentTrigger) return;
    this.scheduleClose();
    if (document.activeElement === this.element) {
      this.element.blur();
    }
  }

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (this.disabled) {
      return;
    }

    if (event.key === 'ArrowRight' && this.parentTrigger) {
      event.preventDefault();
      event.stopPropagation();
      this.openMenu();
      return;
    }

    if (
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      !this.isOpen
    ) {
      event.preventDefault();
      event.stopPropagation();

      this.openMenu(event.key === 'ArrowUp' ? 'last' : 'first');
    }
  }

  openMenu(focus: 'first' | 'last' = 'first'): void {
    if (this.disabled || !this._menu || this.isOpen) {
      return;
    }

    this.cancelCloseTimer();
    this.parentTrigger?.cancelCloseTimer();

    // Reuse the same OverlayRef across open/close cycles.
    this.overlayRef ??= this.getOverlayRef();

    const portal = new TemplatePortal(
      this._menu.templateRef,
      this._menu.viewContainerRef,
    );

    this.menuStack.setOwner(this._menu, this);

    this.overlayRef.attach(portal);

    this.attachOverlayListeners();
    this.subscribeToOverlayEvents();

    requestAnimationFrame(() => {
      if (!this.isOpen || !this._menu) {
        return;
      }

      if (focus === 'last') {
        this._menu.focusLastItem();
      } else {
        this._menu.focusFirstItem();
      }

      if (
        !this.overlayRef?.overlayElement.contains(document.activeElement)
      ) {
        this.overlayRef?.overlayElement
          .querySelector<HTMLElement>('[role="menu"]')
          ?.focus();
      }
    });
  }

  closeMenu(): void {
    this.cancelCloseTimer();

    if (!this.overlayRef?.hasAttached()) {
      return;
    }

    const menu = this._menu;

    this.menuStack.closeDescendants(this);

    this.detachOverlayListeners();

    this.subscriptions.unsubscribe();
    this.subscriptions = new Subscription();

    if (menu) {
      this.menuStack.clearOwner(menu, this);
    }

    this.overlayRef.detach();

    if (menu?.restoreFocus) {
      this.element.focus();
    }
  }

  cancelCloseTimer(): void {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  ngOnDestroy(): void {
    this.closeMenu();
    this.detachOverlayListeners();

    this.subscriptions.unsubscribe();
    this.overlayRef?.dispose();
    this.overlayRef = null;

    this.menuStack.unregister(this);
  }

  private getOverlayRef(): OverlayRef {
    const menu = this._menu!;

    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.element)
      .withPositions(menu.positions ?? this.getDefaultPositions(menu))
      .withPush(true)
      .withFlexibleDimensions(false)
      .withViewportMargin(8);

    return this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      hasBackdrop: menu.hasBackdrop,
      backdropClass: menu.backdropClass,
      panelClass: menu.panelClass,
    });
  }

  private getDefaultPositions(menu: Menu): ConnectedPosition[] {
    // Nested menus align to the top of their parent item.
    if (this.parentTrigger) {
      return [
        {
          originX: 'end',
          originY: 'top',
          overlayX: 'start',
          overlayY: 'top',
        },
        {
          originX: 'start',
          originY: 'top',
          overlayX: 'end',
          overlayY: 'top',
        },
      ];
    }

    const horizontal =
      menu.xPosition === 'after'
        ? [
            { originX: 'start' as const, overlayX: 'start' as const },
            { originX: 'end' as const, overlayX: 'end' as const },
          ]
        : [
            { originX: 'end' as const, overlayX: 'end' as const },
            { originX: 'start' as const, overlayX: 'start' as const },
          ];

    const vertical =
      menu.yPosition === 'below'
        ? [
            {
              originY: menu.overlapTrigger ? 'top' as const : 'bottom' as const,
              overlayY: 'top' as const,
            },
            {
              originY: menu.overlapTrigger ? 'bottom' as const : 'top' as const,
              overlayY: 'bottom' as const,
            },
          ]
        : [
            {
              originY: menu.overlapTrigger ? 'bottom' as const : 'top' as const,
              overlayY: 'bottom' as const,
            },
            {
              originY: menu.overlapTrigger ? 'top' as const : 'bottom' as const,
              overlayY: 'top' as const,
            },
          ];

    const positions: ConnectedPosition[] = [];

    for (const h of horizontal) {
      for (const v of vertical) {
        positions.push({ ...h, ...v });
      }
    }

    return positions;
  }

  private attachOverlayListeners(): void {
    const element = this.overlayRef?.overlayElement;

    if (!element) {
      return;
    }

    element.addEventListener('mouseenter', this.onOverlayMouseEnter);
    element.addEventListener('mouseleave', this.onOverlayMouseLeave);
    element.addEventListener('libMenuClose', this.onMenuCloseRequest);
  }

  private detachOverlayListeners(): void {
    const element = this.overlayRef?.overlayElement;

    if (!element) {
      return;
    }

    element.removeEventListener('mouseenter', this.onOverlayMouseEnter);
    element.removeEventListener('mouseleave', this.onOverlayMouseLeave);
    element.removeEventListener('libMenuClose', this.onMenuCloseRequest);
  }

  private readonly onOverlayMouseEnter = (): void => {
    this.cancelCloseTimer();
    this.parentTrigger?.cancelCloseTimer();
  };

  private readonly onOverlayMouseLeave = (): void => {
    if (this.parentTrigger) {
      this.scheduleClose();
    }
  };

  private readonly onMenuCloseRequest = (): void => {
    this.menuStack.closeAll();
  };

  private subscribeToOverlayEvents(): void {
    if (!this.overlayRef) {
      return;
    }

    this.subscriptions.add(
      this.overlayRef.backdropClick().subscribe(() => {
        this.menuStack.closeAll();
      }),
    );

    this.subscriptions.add(
      this.overlayRef.outsidePointerEvents().subscribe(event => {
        if (this.menuStack.isInsideOpenMenu(event.target)) {
          return;
        }

        if (this._menu?.closeOnOutsideClick) {
          this.menuStack.closeAll();
        }
      }),
    );
  }

  private scheduleClose(): void {
    this.cancelCloseTimer();

    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      this.closeMenu();
    }, 180);
  }
}
