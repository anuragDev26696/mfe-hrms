import { Directive, ElementRef, forwardRef, HostBinding, HostListener, inject, Input, OnDestroy, OnInit, Optional, Renderer2, Self } from '@angular/core';
import { NgControl, Validators } from '@angular/forms';
import { FORM_FIELD_CONTROL, FormFieldControl } from './form-field.model';
import { EMPTY, merge, Subject, takeUntil } from 'rxjs';

@Directive({
  selector: '[formFieldLabel]',
  standalone: true,
})
export class FormFieldLabelDirective {
  private requiredIndicator?: HTMLElement;

  constructor(
    private readonly elementRef: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2
  ) {}

  setControlId(id: string): void {
    if (id) {
      this.renderer.setAttribute(this.elementRef.nativeElement, 'for', id);
    }
  }

  setRequired(required: boolean): void {
    const label = this.elementRef.nativeElement;
    if (required && !this.requiredIndicator) {
      const indicator = this.renderer.createElement('span');
      this.renderer.addClass(indicator, 'text-red-500');
      this.renderer.setAttribute(indicator, 'aria-hidden', 'true');
      this.renderer.appendChild(indicator, this.renderer.createText('*'));
      this.renderer.appendChild(label, indicator);
      this.renderer.setAttribute(label, 'aria-required', 'true');
      this.requiredIndicator = indicator;
    }

    if (!required && this.requiredIndicator) {
      this.renderer.removeChild(label, this.requiredIndicator);
      this.renderer.removeAttribute(label, 'aria-required');
      this.requiredIndicator = undefined;
    }
  }

  @HostListener('click')
  onLabelClick(): void {
    const label = this.elementRef.nativeElement;
    const controlId = label.getAttribute('for');
    if (!controlId) return;
    const control = label.ownerDocument.getElementById(controlId);
    if (!control) return;
    if (control.tagName === 'BUTTON') {
      (control as HTMLButtonElement).focus();
    }
  }
}

@Directive({
  selector: '[formFieldPrefix]',
  standalone: true,
})
export class FormFieldPrefixDirective {}

@Directive({
  selector: '[formFieldSuffix]',
  standalone: true,
})
export class FormFieldSuffixDirective {}

@Directive({
  selector: '[formFieldHint]',
  standalone: true,
})
export class FormFieldHintDirective {
  visible = true;

  @HostBinding('hidden')
  get hidden(): boolean {
    return !this.visible;
  }
}

@Directive({
  selector: '[formFieldError]',
  standalone: true,
  host: {class: 'text-red-500 text-sm'}
})
export class FormFieldErrorDirective {
  visible = false;

  @HostBinding('hidden')
  get hidden(): boolean {
    return !this.visible;
  }

  @HostBinding('attr.role')
  readonly role = 'alert';
}

@Directive({
  selector: 'input[appInput], textarea[appInput]',
  standalone: true,
  providers: [
    {
      provide: FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => InputDirective)
    }
  ],
  host: {
    class: 'w-full h-full bg-transparent p-0 text-sm text-gray-900 placeholder:text-gray-400 outline-none border-none focus:ring-0 focus:outline-none disabled:cursor-not-allowed disabled:text-gray-500'
  }
})
export class InputDirective implements FormFieldControl, OnInit, OnDestroy {
  focused = false;
  private static nextId = 0;
  private readonly destroy$ = new Subject<void>();
  readonly stateChanges = new Subject<void>();
  private readonly elementRef = inject(ElementRef<HTMLInputElement>);
  // @Optional() @Self() private readonly ngControl = inject(NgControl | null);

  constructor(@Optional() @Self() private readonly ngControl: NgControl | null) {
    if (!this.elementRef.nativeElement.id) {
      this.elementRef.nativeElement.id = `form-field-control-${++InputDirective.nextId}`;
    }
  }

  @Input()
  set id(value: string) {
    this.elementRef.nativeElement.id = value || `form-field-control-${++InputDirective.nextId}`;
  }
  get id(): string {
    return this.elementRef.nativeElement.id;
  }

  get value(): string {
    return this.elementRef.nativeElement.value;
  }

  get empty(): boolean {
    return this.value === null || this.value === undefined;
  }

  get required(): boolean {
    const control = this.ngControl?.control;
    return (
      this.elementRef.nativeElement.required || !!control?.hasValidator(Validators.required) || (this.elementRef.nativeElement.type === 'checkbox' && !!control?.hasValidator(Validators.requiredTrue))
    );
  }

  get disabled(): boolean {
    return (this.elementRef.nativeElement.disabled || !!this.ngControl?.disabled);
  }
  get readonly(): boolean {
    return this.elementRef.nativeElement.readOnly;
  }

  get errorState(): boolean {
    const control = this.ngControl?.control;
    return !!(control?.invalid && (control.touched || control.dirty));
  }

  ngOnInit(): void {
    merge(this.ngControl?.valueChanges ?? EMPTY, this.ngControl?.statusChanges ?? EMPTY).pipe(takeUntil(this.destroy$)).subscribe(() => this.emitState());
    this.emitState();
  }

  @HostListener('focus')
  onFocus(): void {
    this.focused = true;
    this.emitState();
  }

  @HostListener('blur')
  onBlur(): void {
    this.focused = false;
    this.emitState();
  }

  @HostListener('input')
  onInput(): void {
    this.emitState();
  }

  @HostListener('change')
  onChange(): void {
    this.emitState();
  }

  private emitState(): void {
    this.stateChanges.next();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.stateChanges.complete();
  }
}