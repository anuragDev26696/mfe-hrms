import { Directive, HostBinding, Input } from '@angular/core';

@Directive({
  selector: '[libMenuGroup]',
  standalone: true,
  exportAs: 'libMenuGroup',
})
export class MenuGroup {
  @Input() ariaLabel: string | null = null;

  @HostBinding('attr.role')
  readonly role = 'group';

  @HostBinding('attr.aria-label')
  get accessibleLabel(): string | null {
    return this.ariaLabel;
  }
}