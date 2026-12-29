import { NgClass } from '@angular/common';
import { AfterContentInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ContentChild, ContentChildren, DestroyRef, inject, QueryList } from '@angular/core';
import { FORM_FIELD_CONTROL, FormFieldControl } from './form-field.model';
import { FormFieldErrorDirective, FormFieldHintDirective, FormFieldLabelDirective, FormFieldPrefixDirective, FormFieldSuffixDirective } from './form-field.directives';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { merge, startWith } from 'rxjs';

@Component({
  imports: [NgClass],
  selector: 'lib-form-field',
  styleUrl: './form-field.css',
  templateUrl: './form-field.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FormField implements AfterContentInit {
  @ContentChild(FORM_FIELD_CONTROL)
  control?: FormFieldControl;

  @ContentChild(FormFieldLabelDirective)
  label?: FormFieldLabelDirective;

  @ContentChild(FormFieldPrefixDirective)
  prefix?: FormFieldPrefixDirective;

  @ContentChild(FormFieldSuffixDirective)
  suffix?: FormFieldSuffixDirective;

  @ContentChildren(FormFieldHintDirective, { descendants: true })
  hints!: QueryList<FormFieldHintDirective>;

  @ContentChildren(FormFieldErrorDirective, { descendants: true })
  errors!: QueryList<FormFieldErrorDirective>;

  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  get hasPrefix(): boolean {
    return !!this.prefix;
  }

  get hasSuffix(): boolean {
    return !!this.suffix;
  }

  get displayedMessages(): 'error' | 'hint' {
    return this.errors?.length && this.control?.errorState ? 'error' : 'hint';
  }

  ngAfterContentInit(): void {
    this.syncControlState();

    this.control?.stateChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.syncControlState();
      this.cdr.markForCheck();
    });

    merge(this.hints.changes, this.errors.changes).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.cdr.markForCheck();
    });
  }

  private syncControlState(): void {
    if (!this.control) {
      return;
    }

    this.label?.setControlId(this.control.id);
    this.label?.setRequired(this.control.required);
  }

  focusControl(): void {
    if (!this.control?.disabled && !this.control?.readonly) {
      this.control?.focus?.();
    }
  }
}
