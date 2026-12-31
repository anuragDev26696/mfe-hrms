import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogRef, DIALOG_DATA, ButtonDirective, FormFieldModule, SelectModule, DialogModule, Switch } from 'shared-ui';
import { LucideDynamicIcon } from '@lucide/angular';
import { ShiftActions, ShiftSelectors } from 'shared-state';
import { Shift, ShiftCreateRequest, ShiftWorkingDay } from 'shared-api';
import { Store } from '@ngxs/store';


@Component({
  imports: [ButtonDirective, FormFieldModule, SelectModule, ReactiveFormsModule, LucideDynamicIcon, Switch, DialogModule],
  selector: 'app-shift-form-dialog',
  styleUrl: './shift-form-dialog.scss',
  templateUrl: './shift-form-dialog.html',
})
export class ShiftFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly dialogRef = inject(DialogRef<boolean>);
  readonly shift = inject<Shift | null>(DIALOG_DATA);
  readonly isSaving = this.store.selectSignal(ShiftSelectors.isSaving);

  readonly ShiftWorkingDay = ShiftWorkingDay;

  readonly workingDays = [
    { label: 'Mon', value: ShiftWorkingDay.Monday },
    { label: 'Tue', value: ShiftWorkingDay.Tuesday },
    { label: 'Wed', value: ShiftWorkingDay.Wednesday },
    { label: 'Thu', value: ShiftWorkingDay.Thursday },
    { label: 'Fri', value: ShiftWorkingDay.Friday },
    { label: 'Sat', value: ShiftWorkingDay.Saturday },
    { label: 'Sun', value: ShiftWorkingDay.Sunday },
  ];

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    code: ['', [Validators.required, Validators.maxLength(30)]],
    description: ['', Validators.maxLength(500)],
    startTime: ['', Validators.required],
    endTime: ['', Validators.required],
    isOvernight: [false],
    breakDurationMinutes: [0, [Validators.required, Validators.min(0)]],
    gracePeriodMinutes: [0, [Validators.required, Validators.min(0)]],
    workingDays: [ShiftWorkingDay.Weekdays, Validators.required],
  });

  constructor() {
    if (this.shift) {
      this.form.patchValue({
        ...this.shift,
        description: this.shift.description ?? '',
        startTime: this.shift.startTime.substring(0, 5),
        endTime: this.shift.endTime.substring(0, 5),
      });
    }
  }

  selectWorkingDays(days: ShiftWorkingDay): void {
    this.form.controls.workingDays.setValue(days);
    this.form.controls.workingDays.markAsTouched();
    this.form.markAllAsDirty();
  }

  isWorkingDaySelected(day: ShiftWorkingDay): boolean {
    return (
      (this.form.controls.workingDays.value & day) === day
    );
  }

  toggleWorkingDay(day: ShiftWorkingDay): void {
    const current = this.form.controls.workingDays.value;
    const updated = this.isWorkingDaySelected(day) ? current & ~day : current | day;
    this.form.controls.workingDays.setValue(updated);
    this.form.controls.workingDays.markAsTouched();
    this.form.markAllAsDirty();
  }

  close(): void {
    this.dialogRef.close(false);
  }

  submit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    if (value.workingDays === ShiftWorkingDay.None) {
      this.form.controls.workingDays.markAsTouched();
      return;
    }

    const request: ShiftCreateRequest = {
      ...value,
      name: value.name.trim(),
      code: value.code.trim().toUpperCase(),
      description: value.description?.trim() || null,
    };

    const action = this.shift ? new ShiftActions.Update(this.shift.id, request) : new ShiftActions.Create(request);
    this.store.dispatch(action).subscribe({
      next: () => this.dialogRef.close(true),
    });
  }
}
