import { booleanAttribute, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, HostBinding, inject, Input, OnDestroy } from '@angular/core';
import { OptionGroupConfig, OptionParent, SelectValue } from '../select.types';
import { OPTION_GROUP } from '../select.tokens';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  imports: [LucideDynamicIcon],
  selector: 'lib-option',
  styleUrl: './option.css',
  templateUrl: './option.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full cursor-pointer text-slate-700 outline-none transition-colors dark:text-slate-200',
    '[class.hover:bg-slate-100]': '!disabled',
    '[class.bg-slate-100]': 'active && !disabled',
    '[class.dark:bg-slate-800]': 'active && !disabled',
    '[class.dark:hover:bg-slate-800]': '!disabled',
    '[class.bg-indigo-50]': 'selected',
    '[class.text-indigo-700]': 'selected',
    '[class.dark:bg-indigo-950]': 'selected',
    '[class.dark:text-indigo-300]': 'selected',
    '[class.font-medium]': 'selected',
    '[class.cursor-not-allowed]': 'disabled',
    '[class.opacity-50]': 'disabled',
    '[attr.role]': '"option"',
    '[attr.aria-selected]': 'selected',
    '[attr.aria-disabled]': 'disabled',
    '[attr.tabindex]': '-1',
    '[attr.aria-label]': 'label',
    '(click)': 'onClick()',
  },
})
export class Option implements OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly optionGroup = inject<OptionGroupConfig>(OPTION_GROUP, { optional: true });

  private parent: OptionParent | null = null;

  private ownDisabled = false;
  private _label = '';
  private _value: SelectValue = null;

  @Input()
  set value(value: SelectValue) {
    if (Object.is(this._value, value)) return;
    const previousValue = this._value;
    this._value = value;
    this.refresh();
    this.parent?.optionChanged(this, previousValue);
  }
  @Input()
  set ngValue(value: SelectValue) {
    this._value = value;
  }

  get value(): SelectValue {
    return this._value;
  }

  @Input({ transform: booleanAttribute })
  set disabled(value: boolean) {
    if (this.ownDisabled === value) return;
    this.ownDisabled = value;
    this.refresh();
  }

  get disabled(): boolean {
    return this.ownDisabled || !!this.optionGroup?.disabled;
  }

  @Input()
  set label(value: string) {
    const nextLabel = value ?? '';
    if (this._label === nextLabel) return;

    this._label = nextLabel;
    this.refresh();
    this.parent?.optionLabelChanged(this);
  }

  get label(): string {
    return (this._label || this.elementRef.nativeElement.textContent?.trim() || '');
  }

  get selected(): boolean {
    return this.parent?.isOptionSelected(this.value) ?? false;
  }

  get active(): boolean {
    return this.parent?.isOptionActive(this) ?? false;
  }

  get multiple(): boolean {
    return this.parent?.multiple ?? false;
  }

  get visible(): boolean {
    return this.parent?.isOptionVisible(this) ?? true;
  }

  @HostBinding('attr.id')
  id = '';

  @HostBinding('style.display')
  get displayStyle(): string {
    return this.visible ? '' : 'none';
  }

  onClick(): void {
    if (!this.disabled) {
      this.parent?.selectOption(this);
    }
  }

  refresh(): void {
    this.cdr.markForCheck();
  }

  scrollIntoView(): void {
    this.elementRef.nativeElement.scrollIntoView({
      block: 'nearest',
    });
  }

  setParent(parent: OptionParent): void {
    if (this.parent === parent) {
      return;
    }
    this.parent?.unregisterOption(this);
    this.parent = parent;
    this.parent.registerOption(this);
    this.refresh();
  }

  ngOnDestroy(): void {
    this.parent?.unregisterOption(this);
    this.parent = null;
  }
}
