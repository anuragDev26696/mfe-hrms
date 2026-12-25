import { AfterContentInit, booleanAttribute, ChangeDetectionStrategy, ChangeDetectorRef, Component, ContentChildren, DestroyRef, forwardRef, inject, Input, QueryList } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OPTION_GROUP } from '../select.tokens';
import { OptionGroupConfig } from '../select.types';
import { Option } from '../option/option';

@Component({
  imports: [],
  selector: 'lib-option-group',
  styleUrl: './option-group.css',
  templateUrl: './option-group.html',
  providers: [
    {
      provide: OPTION_GROUP,
      useExisting: forwardRef(() => OptionGroup),
    },
  ],
  host: {
    class: 'w-full',
    '[attr.role]': '"group"',
    '[attr.aria-label]': 'label',
    '[class.hidden]': '!hasVisibleOptions',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OptionGroup implements OptionGroupConfig, AfterContentInit {
  @ContentChildren(Option, { descendants: true }) options!: QueryList<Option>;

  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  private _disabled = false;
  private visibleOptions = 0;

  @Input({ required: true }) label = '';

  @Input({ transform: booleanAttribute })
  set disabled(value: boolean) {
    if (this._disabled === value) return;
    this._disabled = value;
    this.options?.forEach(option => option.refresh());
    this.cdr.markForCheck();
  }

  get disabled(): boolean {
    return this._disabled;
  }

  get hasVisibleOptions(): boolean {
    return this.visibleOptions > 0;
  }

  ngAfterContentInit(): void {
    this.refreshVisibility();
    this.options.changes.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.refreshVisibility());
  }

  setVisibleOptions(count: number): void {
    this.visibleOptions = count;
    this.cdr.markForCheck();
  }

  refreshVisibility(): void {
    const count = this.options?.filter(option => option.visible).length ?? 0;
    this.setVisibleOptions(count);
  }
}
