import { Directive, ElementRef, HostBinding, HostListener, Input, OnChanges, OnInit, Renderer2, SimpleChanges, inject } from '@angular/core';
import type { MenuItemColor } from './menu.types';

@Directive({
  selector: '[libMenuItem]',
  standalone: true,
  exportAs: 'libMenuItem',
})
export class MenuItem implements OnInit, OnChanges {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  private static readonly BASE_CLASSES = [
    'flex',
    'w-full',
    'min-w-0',
    'items-center',
    'gap-2',
    'rounded-sm',
    'px-3',
    'py-2',
    'text-left',
    'text-sm',
    'font-normal',
    'transition-colors',
    'outline-none',
    'cursor-pointer',
    'focus-visible:outline-none',
    'disabled:cursor-not-allowed',
  ];

  private static readonly COLOR_CLASSES: Record<MenuItemColor, string[]> = {
    default: [
      'text-gray-700',
      'hover:bg-gray-100',
      'focus-visible:bg-gray-100',
      'dark:text-gray-200',
      'dark:hover:bg-gray-700',
      'dark:focus-visible:bg-gray-700',
    ],
    primary: [
      'text-indigo-600',
      'hover:bg-indigo-50',
      'focus-visible:bg-indigo-50',
      'dark:text-indigo-400',
      'dark:hover:bg-indigo-950',
      'dark:focus:bg-indigo-950',
    ],
    success: [
      'text-green-600',
      'hover:bg-green-50',
      'focus-visible:bg-green-50',
      'dark:text-green-400',
      'dark:hover:bg-green-950',
      'dark:focus:bg-green-950',
    ],
    warning: [
      'text-amber-600',
      'hover:bg-amber-50',
      'focus-visible:bg-amber-50',
      'dark:text-amber-400',
      'dark:hover:bg-amber-950',
      'dark:focus:bg-amber-950',
    ],
    danger: [
      'text-red-600',
      'hover:bg-red-50',
      'focus-visible:bg-red-50',
      'dark:text-red-400',
      'dark:hover:bg-red-950',
      'dark:focus:bg-red-950',
    ],
    info: [
      'text-blue-600',
      'hover:bg-blue-50',
      'focus-visible:bg-blue-50',
      'dark:text-blue-400',
      'dark:hover:bg-blue-950',
      'dark:focus:bg-blue-950',
    ],
  };

  private static readonly INSET_CLASSES = ['pl-8'];

  private static readonly ACTIVE_CLASSES = [
    'bg-gray-100',
    'dark:bg-gray-700',
  ];

  private static readonly DISABLED_CLASSES = [
    'cursor-not-allowed',
    'pointer-events-none',
    'opacity-50',
  ];

  @Input() color: MenuItemColor = 'default';
  @Input() disabled = false;
  @Input() inset = false;
  @Input() active = false;

  get element(): HTMLElement {
    return this.elementRef.nativeElement;
  }

  get textLabel(): string {
    return this.element.textContent?.trim().toLowerCase() ?? '';
  }

  get isDisabled(): boolean {
    return (
      this.disabled ||
      this.element.hasAttribute('disabled') ||
      this.element.getAttribute('aria-disabled') === 'true'
    );
  }

  @HostBinding('attr.role')
  readonly role = 'menuitem';

  @HostBinding('attr.tabindex')
  readonly tabIndex = -1;

  @HostBinding('attr.aria-disabled')
  get ariaDisabled(): string {
    return String(this.isDisabled);
  }

  @HostBinding('attr.disabled')
  get disabledAttribute(): '' | null {
    return this.disabled && this.element.tagName === 'BUTTON' ? '' : null;
  }

  ngOnInit(): void {
    this.updateClasses();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    this.updateClasses();
  }

  focus(): void {
    if (!this.isDisabled) {
      this.element.focus();
    }
  }

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    if (this.isDisabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (this.element.hasAttribute('libMenuTriggerFor')) return;
    this.element.dispatchEvent(new CustomEvent('libMenuClose', { bubbles: true }));
  }

  private updateClasses(): void {
    const element = this.element;

    for (const className of MenuItem.BASE_CLASSES) {
      this.renderer.addClass(element, className);
    }

    for (const classes of Object.values(MenuItem.COLOR_CLASSES)) {
      for (const className of classes) {
        this.renderer.removeClass(element, className);
      }
    }

    for (const className of MenuItem.COLOR_CLASSES[this.color]) {
      this.renderer.addClass(element, className);
    }

    this.updateConditionalClasses(MenuItem.INSET_CLASSES, this.inset);
    this.updateConditionalClasses(MenuItem.ACTIVE_CLASSES, this.active);
    this.updateConditionalClasses(MenuItem.DISABLED_CLASSES, this.isDisabled);
  }

  private updateConditionalClasses(classes: string[], condition: boolean): void {
    for (const className of classes) {
      if (condition) {
        this.renderer.addClass(this.element, className);
      } else {
        this.renderer.removeClass(this.element, className);
      }
    }
  }
}