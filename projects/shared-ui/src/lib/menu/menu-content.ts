import { Directive, HostListener, Input, inject, ElementRef } from '@angular/core';

@Directive({
  selector: '[libMenuContent]',
  standalone: true,
  exportAs: 'libMenuContent',
})
export class MenuContent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  @Input() closeOnClick = false;

  @HostListener('click')
  onClick(): void {
    if (!this.closeOnClick) return;
    this.elementRef.nativeElement.dispatchEvent(new CustomEvent('libMenuClose', {bubbles: true}));
  }
}