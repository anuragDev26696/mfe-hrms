
import { Injectable } from '@angular/core';

import type { Menu } from './menu';

export interface MenuTriggerRef {
  readonly element: HTMLElement;
  readonly overlayElement: HTMLElement | null;
  readonly isOpen: boolean;

  openMenu(focus?: 'first' | 'last'): void;
  closeMenu(): void;
  cancelCloseTimer(): void;
}

@Injectable({ providedIn: 'root' })
export class MenuStack {
  private readonly triggers = new Set<MenuTriggerRef>();
  private readonly owners = new Map<Menu, MenuTriggerRef>();

  register(trigger: MenuTriggerRef): void {
    this.triggers.add(trigger);
  }

  unregister(trigger: MenuTriggerRef): void {
    this.triggers.delete(trigger);

    for (const [menu, owner] of this.owners) {
      if (owner === trigger) {
        this.owners.delete(menu);
      }
    }
  }

  setOwner(menu: Menu, trigger: MenuTriggerRef): void {
    this.owners.set(menu, trigger);
  }

  clearOwner(menu: Menu, trigger: MenuTriggerRef): void {
    if (this.owners.get(menu) === trigger) {
      this.owners.delete(menu);
    }
  }

  closeMenu(menu: Menu): void {
    this.owners.get(menu)?.closeMenu();
  }

  getParent(trigger: MenuTriggerRef): MenuTriggerRef | null {
    const candidates = [...this.triggers].filter(candidate =>
      candidate !== trigger &&
      candidate.isOpen &&
      candidate.overlayElement?.contains(trigger.element)
    );

    // Find the nearest containing overlay, not an ancestor menu.
    return candidates.find(candidate =>
      !candidates.some(other =>
        other !== candidate &&
        candidate.overlayElement?.contains(other.overlayElement)
      )
    ) ?? null;
  }

  getDescendants(trigger: MenuTriggerRef): MenuTriggerRef[] {
    const descendants: MenuTriggerRef[] = [];
    const visited = new Set<MenuTriggerRef>();

    const collect = (parent: MenuTriggerRef): void => {
      for (const candidate of this.triggers) {
        if (
          visited.has(candidate) ||
          !candidate.isOpen ||
          !parent.overlayElement?.contains(candidate.element)
        ) {
          continue;
        }

        visited.add(candidate);
        collect(candidate);
        descendants.push(candidate);
      }
    };

    collect(trigger);
    return descendants;
  }

  closeDescendants(trigger: MenuTriggerRef): void {
    for (const descendant of this.getDescendants(trigger)) {
      descendant.closeMenu();
    }
  }

  closeAll(): void {
    // Close root menus first. Their close operation also closes descendants.
    const roots = [...this.triggers].filter(
      trigger => trigger.isOpen && !this.getParent(trigger)
    );

    for (const trigger of roots) {
      trigger.closeMenu();
    }

    // Fallback for any remaining open menus.
    for (const trigger of this.triggers) {
      if (trigger.isOpen) {
        trigger.closeMenu();
      }
    }
  }

  isInsideOpenMenu(target: EventTarget | null): boolean {
    if (!target || typeof (target as Node).nodeType !== 'number') {
      return false;
    }

    const node = target as Node;

    for (const trigger of this.triggers) {
      if (
        trigger.isOpen &&
        (
          trigger.element.contains(node) ||
          trigger.overlayElement?.contains(node)
        )
      ) {
        return true;
      }
    }

    return false;
  }
}
