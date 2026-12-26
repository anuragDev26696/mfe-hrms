import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, Optional, Output, Self } from '@angular/core';
import { SwitchAlignment, SwitchColor, SwitchLabelPosition, SwitchSize } from './switch.types';
import { NgClass } from '@angular/common';
import { ControlValueAccessor, NgControl } from '@angular/forms';

const SIZE_CLASSES: Record<SwitchSize, { track: string; thumb: string }> = {
  sm: {
    track: 'h-5 w-9',
    thumb: 'left-0.75 size-3.5 peer-checked:translate-x-4',
  },
  md: {
    track: 'h-6 w-11',
    thumb: 'left-1 size-4 peer-checked:translate-x-5',
  },
  lg: {
    track: 'h-7 w-13',
    thumb: 'left-1 size-5 peer-checked:translate-x-6',
  },
};

const COLOR_CLASSES: Record<SwitchColor, string> = {
  indigo: 'peer-checked:bg-indigo-600 peer-focus-visible:ring-indigo-300 peer-focus:ring-indigo-300 dark:peer-focus-visible:ring-indigo-900 dark:peer-focus:ring-indigo-900',
  blue: 'peer-checked:bg-blue-600 peer-focus-visible:ring-blue-300 peer-focus:ring-blue-300 dark:peer-focus-visible:ring-blue-900 dark:peer-focus:ring-blue-900',
  green: 'peer-checked:bg-green-600 peer-focus-visible:ring-green-300 peer-focus:ring-green-300 dark:peer-focus-visible:ring-green-900 dark:peer-focus:ring-green-900',
  red: 'peer-checked:bg-red-600 peer-focus-visible:ring-red-300 peer-focus:ring-red-300 dark:peer-focus-visible:ring-red-900 dark:peer-focus:ring-red-900',
  amber: 'peer-checked:bg-amber-500 peer-focus-visible:ring-amber-300 peer-focus:ring-amber-300 dark:peer-focus-visible:ring-amber-900 dark:peer-focus:ring-amber-900',
  rose: 'peer-checked:bg-rose-600 peer-focus-visible:ring-rose-300 peer-focus:ring-rose-300 dark:peer-focus-visible:ring-rose-900 dark:peer-focus:ring-rose-900',
  violet: 'peer-checked:bg-violet-600 peer-focus-visible:ring-violet-300 peer-focus:ring-violet-300 dark:peer-focus-visible:ring-violet-900 dark:peer-focus:ring-violet-900',
  teal: 'peer-checked:bg-teal-600 peer-focus-visible:ring-teal-300 peer-focus:ring-teal-300 dark:peer-focus-visible:ring-teal-900 dark:peer-focus:ring-teal-900',
};

@Component({
  imports: [NgClass],
  selector: 'lib-switch',
  styleUrl: './switch.css',
  templateUrl: './switch.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Switch implements ControlValueAccessor {
  private static nextId = 0;

  @Input() id = `lib-switch-${Switch.nextId++}`;
  @Input() name?: string;
  @Input() ariaLabel?: string;
  @Input() ariaDescribedby?: string;

  @Input() color: SwitchColor = 'indigo';
  @Input() size: SwitchSize = 'md';
  @Input() labelPosition: SwitchLabelPosition = 'after';
  @Input() horizontalAlignment: SwitchAlignment = 'start';
  @Input() verticalAlignment: SwitchAlignment = 'center';

  @Input() labelFullWidth = false;
  @Input() labelHidden = false;
  @Input() required = false;
  @Input() checked = false;
  @Input() disabled = false;

  @Output() checkedChange = new EventEmitter<boolean>();

  private formDisabled = false;

  private onChange: (value: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  private readonly ngControl = inject(NgControl, { optional: true, self: true });
  
  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  get isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  get trackClass(): string {
    return SIZE_CLASSES[this.size].track;
  }

  get thumbClass(): string {
    return SIZE_CLASSES[this.size].thumb;
  }

  get colorClass(): string {
    return COLOR_CLASSES[this.color];
  }

  get horizontalAlignmentClass(): string {
    return {
      start: 'justify-start',
      center: 'justify-center',
      end: 'justify-end',
    }[this.horizontalAlignment];
  }

  get verticalAlignmentClass(): string {
    return {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
    }[this.verticalAlignment];
  }

  writeValue(value: boolean | null): void {
    this.checked = !!value;
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.checked = input.checked;
    this.onChange(this.checked);
    this.checkedChange.emit(this.checked);
  }

  onBlur(): void {
    this.onTouched();
  }
}
