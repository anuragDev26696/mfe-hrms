import { booleanAttribute, Directive, ElementRef, HostBinding, Input, OnChanges, OnInit, Renderer2, SimpleChanges } from '@angular/core';
import { APPEARANCE_CLASSES, BASE_CLASSES, BUTTON_RADIUS_CLASSES, ButtonAppearance, ButtonColor, ButtonRounded, ButtonSize, ButtonVariant, COLOR_CLASSES, DISABLED_CLASSES, ICON_SIZE_CLASSES, ROUNDED_CLASSES, SIZE_CLASSES, SPINNER_SIZE_CLASSES } from './button.types';
import { TooltipDirective } from '../directives';

@Directive({
  selector: '[appButton]',
  standalone: true,
  hostDirectives: [TooltipDirective],
})
export class ButtonDirective implements OnInit, OnChanges {
  @Input() color: ButtonColor = 'primary';
  @Input() variant: ButtonVariant = 'filled';
  @Input() appearance: ButtonAppearance = 'button';
  @Input() size: ButtonSize = 'md';
  @Input() tooltip?: string;
  @Input() loaderText: string = 'Loading...';
  @Input() rounded?: ButtonRounded;

  @Input({ transform: booleanAttribute }) loading = false;
  @Input({ transform: booleanAttribute }) fullWidth = false;
  @Input({ transform: booleanAttribute }) disabled = false;

  @HostBinding('disabled')
  get isDisabled(): boolean {
    return this.disabled || this.loading;
  }

  @HostBinding('attr.aria-busy')
  get ariaBusy(): string | null {
    return this.loading ? 'true' : null;
  }

  private appliedClasses: string[] = [];
  private appliedSpinnerSizeClass?: string;
  private spinnerElement?: HTMLElement;
  private loaderTextElement?: HTMLElement;
  private originalContent?: DocumentFragment;

  constructor(
    private readonly elementRef: ElementRef<HTMLButtonElement>,
    private readonly renderer: Renderer2,
    private readonly tooltipDirective: TooltipDirective,
  ) {}

  ngOnChanges(_changes: SimpleChanges): void {
    this.applyClasses();
    this.updateLoadingState();
    this.updateTooltip();
  }

  ngOnInit(): void {
    this.applyClasses();
    this.updateLoadingState();
    this.updateTooltip();
  }

  private updateTooltip(): void {
    this.tooltipDirective.tooltipText = this.tooltip ?? '';
    this.tooltipDirective.setTooltipEnabled(this.appearance === 'icon' || !!this.tooltip);
  }

  private applyClasses(): void {
    const sizeClasses = this.appearance === 'icon' || this.appearance === 'fab' ? ICON_SIZE_CLASSES[this.size] : SIZE_CLASSES[this.size];

    const radiusClass = this.rounded ? ROUNDED_CLASSES[this.rounded] : this.appearance === 'button' ? BUTTON_RADIUS_CLASSES[this.size] : 'rounded-full';

    const classes = [
      ...BASE_CLASSES,
      ...sizeClasses,
      ...COLOR_CLASSES[this.color][this.variant],
      ...APPEARANCE_CLASSES[this.appearance],
      ...DISABLED_CLASSES[this.variant],
      radiusClass,
    ];

    if (this.fullWidth) {
      classes.push('w-full');
    }

    for (const className of this.appliedClasses) {
      this.renderer.removeClass(this.elementRef.nativeElement, className);
    }

    const uniqueClasses = [...new Set(classes)];
    for (const className of uniqueClasses) {
      this.renderer.addClass(this.elementRef.nativeElement, className);
    }

    this.appliedClasses = uniqueClasses;
  }

  private updateLoadingState(): void {
    const button = this.elementRef.nativeElement;
    const isIconOnly = this.appearance === 'icon' || this.appearance === 'fab';

    if (this.loading) {
      // 1. Original content ko save karke DOM se hatao (sirf ek baar)
      if (!this.originalContent) {
        const fragment = document.createDocumentFragment();
        while (button.firstChild) {
          fragment.appendChild(button.firstChild);
        }
        this.originalContent = fragment;
      }

      // 2. Spinner create & append karo agar nahi hai
      if (!this.spinnerElement) {
        const spinner = this.renderer.createElement('span') as HTMLElement;
        this.renderer.addClass(spinner, 'shrink-0');
        this.renderer.addClass(spinner, 'animate-spin');
        this.renderer.addClass(spinner, 'rounded-full');
        this.renderer.addClass(spinner, 'border-2');
        this.renderer.addClass(spinner, 'border-current');
        this.renderer.addClass(spinner, 'border-r-transparent');
        this.renderer.setAttribute(spinner, 'aria-hidden', 'true');
        this.renderer.appendChild(button, spinner);
        this.spinnerElement = spinner;
      }
      const newSizeClass = SPINNER_SIZE_CLASSES[this.size];
      if (this.appliedSpinnerSizeClass !== newSizeClass) {
        if (this.appliedSpinnerSizeClass) {
          this.renderer.removeClass(this.spinnerElement, this.appliedSpinnerSizeClass);
        }
        this.renderer.addClass(this.spinnerElement, newSizeClass);
        this.appliedSpinnerSizeClass = newSizeClass;
      }

      // 3. loaderText handle karo (icon aur fab ke case mein skip)
      const shouldShowText = !isIconOnly && !!this.loaderText?.trim();
      if (shouldShowText) {
        if (!this.loaderTextElement) {
          const textEl = this.renderer.createElement('span') as HTMLElement;
          this.renderer.appendChild(button, textEl);
          this.loaderTextElement = textEl;
        }
        this.renderer.setProperty(this.loaderTextElement, 'textContent', this.loaderText);
      } else if (this.loaderTextElement) {
        this.renderer.removeChild(button, this.loaderTextElement);
        this.loaderTextElement = undefined;
      }
    } else {
      // 1. Spinner aur loaderText remove karo
      if (this.spinnerElement) {
        this.renderer.removeChild(button, this.spinnerElement);
        this.spinnerElement = undefined;
        this.appliedSpinnerSizeClass = undefined;
      }

      if (this.loaderTextElement) {
        this.renderer.removeChild(button, this.loaderTextElement);
        this.loaderTextElement = undefined;
      }

      // 2. Original content wapas restore karo
      if (this.originalContent) {
        button.appendChild(this.originalContent);
        this.originalContent = undefined;
      }
    }
  }
}
