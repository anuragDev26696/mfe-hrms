import { Directive, ElementRef, HostListener, Input, OnDestroy, inject } from '@angular/core';
import { ConnectedPosition, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { Tooltip } from '../tooltip/tooltip';
import { TOOLTIP_CONFIG, TooltipConfig } from '../tooltip/tooltip.config';

@Directive({
  selector: '[appTooltip]',
  standalone: true
})
export class TooltipDirective implements OnDestroy {
  @Input('appTooltip') tooltipText = '';
  @Input() tooltipAttribute?: string;

  // Optional local inputs to override global config on specific elements
  @Input() tooltipPosition?: TooltipConfig['position'];
  @Input() tooltipShowDelay?: number;
  @Input() tooltipOffset?: number;

  private overlay = inject(Overlay);
  private elementRef = inject(ElementRef<HTMLElement>);
  private defaultConfig = inject(TOOLTIP_CONFIG);

  private overlayRef: OverlayRef | null = null;
  private showTimeout: ReturnType<typeof setTimeout> | null = null;
  private hideTimeout: ReturnType<typeof setTimeout> | null = null;

  // Resolve config: Local Input -> Global Config Token
  private get position(): TooltipConfig['position'] {
    return this.tooltipPosition ?? this.defaultConfig.position;
  }

  private get showDelay(): number {
    return this.tooltipShowDelay ?? this.defaultConfig.showDelay;
  }

  private get offset(): number {
    return this.tooltipOffset ?? this.defaultConfig.offset;
  }

  private get resolvedText(): string {
    if (this.tooltipText?.trim()) {
      return this.tooltipText;
    }
    const host = this.elementRef.nativeElement;

    if (this.tooltipAttribute) {
      return host.getAttribute(this.tooltipAttribute) || '';
    }

    return (host.getAttribute('aria-label') || host.getAttribute('title') || '');
  }

  private enabled = true;
  setTooltipEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.clearTimer('show');
      this.clearTimer('hide');
      this.destroyOverlay();
    }
  }

  @HostListener('mouseenter')
  @HostListener('focus')
  show(): void {
    if (!this.enabled || !this.resolvedText.trim() || this.overlayRef) return;

    this.clearTimer('hide');

    this.showTimeout = setTimeout(() => {
      this.createOverlay();
    }, this.showDelay);
  }

  @HostListener('mouseleave')
  @HostListener('blur')
  hide(): void {
    this.clearTimer('show');

    this.hideTimeout = setTimeout(() => {
      this.destroyOverlay();
    }, this.defaultConfig.hideDelay);
  }

  private createOverlay(): void {
    if (this.overlayRef) return;

    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.elementRef)
      .withPositions(this.getPositionList());

    this.overlayRef = this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition()
    });

    const portal = new ComponentPortal(Tooltip);
    const componentRef = this.overlayRef.attach(portal);
    componentRef.instance.text = this.resolvedText;
  }

  private getPositionList(): ConnectedPosition[] {
    const offset = this.offset;
    const positions: Record<TooltipConfig['position'], ConnectedPosition> = {
      top: { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -offset },
      bottom: { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: offset },
      left: { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -offset },
      right: { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: offset }
    };

    // Preferred position comes first; remaining act as automatic fallbacks
    const selected = positions[this.position];
    const fallbackList = Object.values(positions).filter(p => p !== selected);
    return [selected, ...fallbackList];
  }

  private clearTimer(timer: 'show' | 'hide'): void {
    if (timer === 'show' && this.showTimeout) {
      clearTimeout(this.showTimeout);
      this.showTimeout = null;
    }
    if (timer === 'hide' && this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }
  }

  private destroyOverlay(): void {
    if (this.overlayRef) {
      this.overlayRef.dispose();
      this.overlayRef = null;
    }
  }

  ngOnDestroy(): void {
    this.clearTimer('show');
    this.clearTimer('hide');
    this.destroyOverlay();
  }
}