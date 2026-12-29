import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { HalfDayPeriod, LeaveRequestCreate, LeaveRequestResponse, LeaveRequestStatus, PagedData } from 'shared-api';
import { ButtonDirective, Checkbox, FormFieldModule, ProgressBar, SelectModule } from 'shared-ui';
import { LeaveActions, LeaveSelectors, LeaveTypeActions, LeaveTypeSelectors } from 'shared-state';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  imports: [DatePipe, FormFieldModule, SelectModule, Checkbox, ReactiveFormsModule, ButtonDirective, ProgressBar, RouterLink],
  selector: 'app-leaves',
  styleUrl: './leaves.scss',
  templateUrl: './leaves.html',
})
export class Leaves implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly leaveTypes = this.store.selectSignal(LeaveTypeSelectors.leaveTypes);

  readonly applications = this.store.selectSignal<PagedData<LeaveRequestResponse>>(LeaveSelectors.applications);
  readonly isLoading = this.store.selectSignal(LeaveSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(LeaveSelectors.isSaving);
  readonly error = this.store.selectSignal(LeaveSelectors.error);

  readonly LeaveRequestStatus = LeaveRequestStatus;
  readonly halfDayPeriods = [
    { label: 'First Half', value: HalfDayPeriod.FirstHalf },
    { label: 'Second Half', value: HalfDayPeriod.SecondHalf },
  ];

  readonly form = this.fb.group({
    leaveTypeId: this.fb.control(0, {nonNullable: true, validators: [Validators.required, Validators.min(1)]}),
    startDate: this.fb.control('', {nonNullable: true, validators: [Validators.required]}),
    endDate: this.fb.control('', {nonNullable: true, validators: [Validators.required]}),
    isHalfDay: this.fb.control(false, {nonNullable: true}),
    halfDayPeriod: [null as HalfDayPeriod | null],
    reason: this.fb.control('', {nonNullable: true, validators: [Validators.required, Validators.minLength(5), Validators.maxLength(1000)]}),
  });

  ngOnInit(): void {
    if (this.leaveTypes() === null) {
      this.store.dispatch(new LeaveTypeActions.Load());
    }

    this.loadApplications();
  }

  loadApplications(): void {
    this.store.dispatch(
      new LeaveActions.Search({
        pageNumber: 1,
        pageSize: 10,
      }),
    );
  }

  onHalfDayChange(isHalfDay: boolean): void {
    this.form.controls.isHalfDay.setValue(isHalfDay);

    if (!isHalfDay) {
      this.form.controls.halfDayPeriod.setValue(null);
    } else {
      this.form.controls.halfDayPeriod.setValidators(Validators.required);
      this.form.controls.halfDayPeriod.updateValueAndValidity();
    }
  }

  submit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    if (value.endDate < value.startDate) {
      this.form.controls.endDate.setErrors({ invalidRange: true });
      return;
    }

    const request: LeaveRequestCreate = {
      ...value,
      endDate: value.startDate && value.isHalfDay ? value.startDate : value.endDate,
      halfDayPeriod: value.isHalfDay ? value.halfDayPeriod : null,
      reason: value.reason.trim(),
    };

    this.store.dispatch(new LeaveActions.Create(request)).subscribe({
      next: () => {
        this.form.reset({
          leaveTypeId: 0,
          startDate: '',
          endDate: '',
          isHalfDay: false,
          halfDayPeriod: null,
          reason: '',
        });
      },
    });
  }

  getStatusLabel(status: LeaveRequestStatus): string {
    return LeaveRequestStatus[status];
  }
}
