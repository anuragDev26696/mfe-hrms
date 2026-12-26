import { booleanAttribute, ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, HostBinding, inject, Input, Output } from '@angular/core';
import { CheckboxAlignment, CheckboxColor, CheckboxLabelPosition, CheckboxSize } from './checkbox.types';
import { NgClass } from '@angular/common';
import { ControlValueAccessor, NgControl } from '@angular/forms';

const SIZE_CLASSES: Record<CheckboxSize, string> = {
  xs: 'size-3.5',
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
};

const LABEL_SIZE_CLASSES: Record<CheckboxSize, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-sm',
  lg: 'text-base',
};

const COLOR_CLASSES: Record<CheckboxColor, string> = {
  primary: ['border-slate-300', 'checked:border-indigo-600', 'checked:bg-indigo-600', 'indeterminate:border-indigo-600', 'indeterminate:bg-indigo-600', 'focus-visible:ring-indigo-500'].join(' '),
  secondary: [ 'border-slate-300', 'checked:border-slate-600', 'checked:bg-slate-600', 'indeterminate:border-slate-600', 'indeterminate:bg-slate-600', 'focus-visible:ring-slate-500'].join(' '),
  success: ['border-slate-300', 'checked:border-green-600', 'checked:bg-green-600', 'indeterminate:border-green-600', 'indeterminate:bg-green-600', 'focus-visible:ring-green-500'].join(' '),
  danger: ['border-slate-300', 'checked:border-red-600', 'checked:bg-red-600', 'indeterminate:border-red-600', 'indeterminate:bg-red-600', 'focus-visible:ring-red-500'].join(' '),
  warning: ['border-slate-300', 'checked:border-amber-500', 'checked:bg-amber-500', 'indeterminate:border-amber-500', 'indeterminate:bg-amber-500', 'focus-visible:ring-amber-500'].join(' '),
  info: ['border-slate-300', 'checked:border-sky-600', 'checked:bg-sky-600', 'indeterminate:border-sky-600', 'indeterminate:bg-sky-600', 'focus-visible:ring-sky-500'].join(' '),
  neutral: ['border-slate-300', 'checked:border-gray-700', 'checked:bg-gray-700', 'indeterminate:border-gray-700', 'indeterminate:bg-gray-700', 'focus-visible:ring-gray-500'].join(' '),
};

@Component({
  imports: [NgClass],
  selector: 'lib-checkbox',
  styleUrl: './checkbox.css',
  templateUrl: './checkbox.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'w-full min-w-0',
  },
})
export class Checkbox implements ControlValueAccessor {
  private static nextId = 0;

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ngControl = inject(NgControl, { optional: true, self: true });

  @Input() id = `app-checkbox-${++Checkbox.nextId}`;
  @Input() name = '';
  @Input() ariaLabel = '';
  @Input() ariaDescribedby = '';

  @Input() color: CheckboxColor = 'primary';
  @Input() size: CheckboxSize = 'md';
  @Input() labelPosition: CheckboxLabelPosition = 'after';
  @Input() alignment: CheckboxAlignment = 'start';
  
  @Input({ transform: booleanAttribute }) labelFullWidth = false;
  @Input({ transform: booleanAttribute }) labelHidden = false;
  @Input({ transform: booleanAttribute }) required = false;

  private _checked = false;
  private _indeterminate = false;
  private _inputDisabled = false;
  private _formDisabled = false;

  @Input({ transform: booleanAttribute })
  set checked(value: boolean) {
    this._checked = value;
    this.cdr.markForCheck();
  }

  get checked(): boolean {
    return this._checked;
  }

  @Input({ transform: booleanAttribute })
  set indeterminate(value: boolean) {
    this._indeterminate = value;
    this.cdr.markForCheck();
  }

  get indeterminate(): boolean {
    return this._indeterminate;
  }

  @Input({ transform: booleanAttribute })
  set disabled(value: boolean) {
    this._inputDisabled = value;
    this.cdr.markForCheck();
  }

  get disabled(): boolean {
    return this._inputDisabled || this._formDisabled;
  }

  @Output() checkedChange = new EventEmitter<boolean>();
  @Output() indeterminateChange = new EventEmitter<boolean>();

  private onChange: (value: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  get checkboxSizeClass(): string {
    return SIZE_CLASSES[this.size];
  }

  get labelSizeClass(): string {
    return LABEL_SIZE_CLASSES[this.size];
  }

  get colorClass(): string {
    return COLOR_CLASSES[this.color];
  }

  get alignmentClass(): string {
    const alignmentClasses: Record<CheckboxAlignment, string> = {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
    };
    return alignmentClasses[this.alignment];
  }

  writeValue(value: unknown): void {
    this._checked = value === true;
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this._formDisabled = disabled;
    this.cdr.markForCheck();
  }

  onInputChange(event: Event): void {
    if (this.disabled) return;

    const input = event.target as HTMLInputElement;
    this._checked = input.checked;

    if (this._indeterminate) {
      this._indeterminate = false;
      this.indeterminateChange.emit(false);
    }
    this.onChange(this._checked);
    this.checkedChange.emit(this._checked);
    this.cdr.markForCheck();
  }

  onBlur(): void {
    this.onTouched();
  }
}
