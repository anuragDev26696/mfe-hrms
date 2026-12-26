import { Component, Input } from '@angular/core';

@Component({
  selector: 'lib-menu-divider',
  standalone: true,
  template: '',
  host: {
    class: 'my-1 block border-t border-gray-200 dark:border-gray-700',
    role: 'separator',
    '[attr.aria-orientation]': 'orientation',
  },
})
export class MenuDivider {
  @Input() orientation: 'horizontal' | 'vertical' = 'horizontal';
}