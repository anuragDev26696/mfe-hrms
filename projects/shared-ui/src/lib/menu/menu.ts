
import {
  Component,
  ContentChildren,
  Input,
  OnDestroy,
  QueryList,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { ConnectedPosition } from '@angular/cdk/overlay';

import {
  DEFAULT_MENU_CONFIG,
  MenuConfig,
  MenuXPosition,
  MenuYPosition,
} from './menu.types';
import { MenuItem } from './menu-item';
import { MenuStack } from './menu-stack.service';

@Component({
  selector: 'lib-menu',
  standalone: true,
  imports: [NgClass],
  templateUrl: './menu.html',
  exportAs: 'libMenu',
  host: {
    class: 'hidden',
  },
})
export class Menu implements OnDestroy {
  private static nextId = 0;

  private typeaheadBuffer = '';
  private typeaheadTimer: ReturnType<typeof setTimeout> | null = null;

  @Input() id = `lib-menu-${Menu.nextId++}`;

  @Input() xPosition: MenuXPosition = DEFAULT_MENU_CONFIG.xPosition;
  @Input() yPosition: MenuYPosition = DEFAULT_MENU_CONFIG.yPosition;
  @Input() overlapTrigger = DEFAULT_MENU_CONFIG.overlapTrigger;

  @Input() hasBackdrop = DEFAULT_MENU_CONFIG.hasBackdrop;
  @Input() backdropClass = DEFAULT_MENU_CONFIG.backdropClass;
  @Input() panelClass: string | string[] = DEFAULT_MENU_CONFIG.panelClass;

  @Input() closeOnOutsideClick = DEFAULT_MENU_CONFIG.closeOnOutsideClick;
  @Input() restoreFocus = DEFAULT_MENU_CONFIG.restoreFocus;

  @Input() positions: ConnectedPosition[] | null = null;

  @ViewChild('menuContent', { static: true })
  templateRef!: TemplateRef<unknown>;

  @ContentChildren(MenuItem, { descendants: true })
  menuItems!: QueryList<MenuItem>;

  constructor(
    readonly viewContainerRef: ViewContainerRef,
    private readonly menuStack: MenuStack,
  ) {}

  get config(): MenuConfig {
    return {
      xPosition: this.xPosition,
      yPosition: this.yPosition,
      overlapTrigger: this.overlapTrigger,
      hasBackdrop: this.hasBackdrop,
      backdropClass: this.backdropClass,
      panelClass: this.panelClass,
      closeOnOutsideClick: this.closeOnOutsideClick,
      restoreFocus: this.restoreFocus,
    };
  }

  focusFirstItem(): void {
    this.focusItem('first');
  }

  focusLastItem(): void {
    this.focusItem('last');
  }

  onPanelKeydown(event: KeyboardEvent): void {
    const key = event.key;

    if (key === 'Escape' || key === 'ArrowLeft') {
      event.preventDefault();
      event.stopPropagation();
      this.menuStack.closeMenu(this);
      return;
    }

    // Don't interfere with normal keyboard input in custom content.
    if (!this.isMenuNavigationTarget(event.target)) {
      return;
    }

    const items = this.getEnabledItems();

    if (!items.length) {
      return;
    }

    switch (key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusRelativeItem(items, 1, event.target);
        return;

      case 'ArrowUp':
        event.preventDefault();
        this.focusRelativeItem(items, -1, event.target);
        return;

      case 'Home':
        event.preventDefault();
        items[0].focus();
        return;

      case 'End':
        event.preventDefault();
        items[items.length - 1].focus();
        return;

      case 'Enter':
      case ' ':
        event.preventDefault();
        this.getActiveItem(items, event.target)?.element.click();
        return;

      default:
        if (
          key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          this.handleTypeahead(key, items);
        }
    }
  }

  ngOnDestroy(): void {
    this.clearTypeaheadTimer();
  }

  private getEnabledItems(): MenuItem[] {
    return this.menuItems
      ? this.menuItems.toArray().filter(item => !item.isDisabled)
      : [];
  }

  private focusItem(position: 'first' | 'last'): void {
    const items = this.getEnabledItems();

    if (!items.length) {
      return;
    }

    if (position === 'first') {
      items[0].focus();
    } else {
      items[items.length - 1].focus();
    }
  }

  private focusRelativeItem(
    items: MenuItem[],
    direction: 1 | -1,
    target: EventTarget | null,
  ): void {
    const current = this.getActiveItem(items, target);
    const currentIndex = current ? items.indexOf(current) : -1;

    const nextIndex =
      currentIndex === -1
        ? direction === 1
          ? 0
          : items.length - 1
        : (currentIndex + direction + items.length) % items.length;

    items[nextIndex].focus();
  }

  private getActiveItem(
    items: MenuItem[],
    target: EventTarget | null,
  ): MenuItem | undefined {
    if (!target || typeof (target as Node).nodeType !== 'number') {
      return undefined;
    }

    const node = target as Node;

    return items.find(
      item => item.element === node || item.element.contains(node)
    );
  }

  private isMenuNavigationTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
      return false;
    }

    return (
      target.closest('[libMenuItem]') !== null ||
      target.getAttribute('role') === 'menu'
    );
  }

  private handleTypeahead(key: string, items: MenuItem[]): void {
    const character = key.toLowerCase();

    // Repeated letters cycle through items starting with that letter.
    const repeatedCharacter = [...this.typeaheadBuffer].every(
      value => value === character
    );

    this.typeaheadBuffer = repeatedCharacter
      ? character
      : this.typeaheadBuffer + character;

    this.clearTypeaheadTimer();

    this.typeaheadTimer = setTimeout(() => {
      this.typeaheadBuffer = '';
      this.typeaheadTimer = null;
    }, 500);

    const query = this.typeaheadBuffer;
    const activeItem = this.getActiveItem(
      items,
      typeof document !== 'undefined' ? document.activeElement : null
    );

    const startIndex = activeItem ? items.indexOf(activeItem) + 1 : 0;

    const orderedItems = [
      ...items.slice(startIndex),
      ...items.slice(0, startIndex),
    ];

    const matchingItem = orderedItems.find(item =>
      item.textLabel.startsWith(query)
    );

    matchingItem?.focus();
  }

  private clearTypeaheadTimer(): void {
    if (this.typeaheadTimer) {
      clearTimeout(this.typeaheadTimer);
      this.typeaheadTimer = null;
    }
  }
}
