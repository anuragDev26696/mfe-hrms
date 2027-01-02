
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonDirective, DialogModule, DialogRef, DIALOG_DATA, FormFieldModule, Switch, ToasterService, SelectModule} from 'shared-ui';
import { Store } from '@ngxs/store';
import { HolidayResponse, HolidayRequest, HolidayType, HalfDayType, ReligionResponse } from 'shared-api';
import { HolidayActions, HolidaySelectors } from 'shared-state';
import { ReligionActions, ReligionSelectors } from 'shared-state';

@Component({
  imports: [FormFieldModule, ButtonDirective, DialogModule, Switch, ReactiveFormsModule, SelectModule],
  selector: 'app-holiday-form-dialog',
  styleUrl: './holiday-form-dialog.scss',
  templateUrl: './holiday-form-dialog.html',
})
export class HolidayFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly toaster = inject(ToasterService);
  private readonly dialogRef = inject(DialogRef<boolean>);

  readonly holiday = inject<HolidayResponse | null>(DIALOG_DATA);

  readonly isSaving = this.store.selectSignal(HolidaySelectors.isSaving);
  readonly religions = this.store.selectSignal<ReligionResponse[]>(ReligionSelectors.religions);

  readonly HolidayType = HolidayType;
  readonly HalfDayType = HalfDayType;

  readonly form = this.fb.nonNullable.group({
    name: ['', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(150),
    ]],
    date: ['', Validators.required],
    description: ['', Validators.maxLength(500)],
    holidayType: [HolidayType.National, Validators.required],
    isOptional: [false],
    isHalfDay: [false],
    halfDayType: [null as HalfDayType | null],
    religionIds: [[] as number[]],
    isActive: [true],
  });

  constructor() {
    this.store.dispatch(new ReligionActions.Load(false));

    if (this.holiday) {
      this.form.patchValue({
        ...this.holiday,
        description: this.holiday.description ?? '',
        religionIds: this.holiday.religions.map(x => x.id),
      });
    }
  }

  onHolidayTypeChange(): void {
    if (this.form.controls.holidayType.value !== HolidayType.Religious) {
      this.form.controls.religionIds.setValue([]);
      this.form.controls.religionIds.markAsUntouched();
    }
  }

  onHalfDayChange(): void {
    if (!this.form.controls.isHalfDay.value) {
      this.form.controls.halfDayType.setValue(null);
    }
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

    if (
      value.holidayType === HolidayType.Religious &&
      value.religionIds.length === 0
    ) {
      this.form.controls.religionIds.markAsTouched();
      return;
    }

    if (value.isHalfDay && value.halfDayType === null) {
      this.form.controls.halfDayType.markAsTouched();
      return;
    }

    const request: HolidayRequest = {
      ...value,
      name: value.name.trim(),
      description: value.description.trim() || null,
      halfDayType: value.isHalfDay ? value.halfDayType : null,
      religionIds: value.holidayType === HolidayType.Religious ? [...new Set(value.religionIds)] : [],
    };

    const action = this.holiday
      ? new HolidayActions.Update(this.holiday.id, request)
      : new HolidayActions.Create(request);

    this.store.dispatch(action).subscribe({
      next: () => {
        this.toaster.success(`Holidy ${this.holiday ? 'Updated' : 'Created' } Successfully.`);
        this.dialogRef.close(true);
      },
    });
  }
}
