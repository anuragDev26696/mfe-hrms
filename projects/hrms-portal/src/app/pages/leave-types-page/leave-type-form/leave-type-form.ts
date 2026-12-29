import { Component, inject, OnInit } from '@angular/core';
import { ButtonDirective, Checkbox, FormFieldModule, SelectModule, ToasterService } from 'shared-ui';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GenderEligibility, LeaveTypeCreateRequest, LeaveTypeResponse, LeaveTypeUpdateRequest } from 'shared-api';
import { AuthSelectors, LeaveTypeActions, LeaveTypeSelectors } from 'shared-state';
import { Store } from '@ngxs/store';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule, FormFieldModule, ButtonDirective, Checkbox, SelectModule],
  selector: 'app-leave-type-form',
  styleUrl: './leave-type-form.scss',
  templateUrl: './leave-type-form.html',
})
export class LeaveTypeForm implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toaster = inject(ToasterService);

  readonly leaveTypeId = Number(this.route.snapshot.paramMap.get('id'));
  readonly isEditMode = this.route.snapshot.paramMap.has('id');

  readonly genderEligibilityOptions = [
    { label: 'All', value: GenderEligibility.All },
    { label: 'Male', value: GenderEligibility.Male },
    { label: 'Female', value: GenderEligibility.Female },
  ];

  readonly isLoading = this.store.selectSignal(LeaveTypeSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(LeaveTypeSelectors.isSaving);
  readonly error = this.store.selectSignal(LeaveTypeSelectors.error);

  readonly canCreate = this.store.selectSignal(AuthSelectors.hasPermission('LeaveType.Create'));
  readonly canUpdate = this.store.selectSignal(AuthSelectors.hasPermission('LeaveType.Update'));

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    }),
    code: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(20),
        Validators.pattern(/^[a-zA-Z0-9_-]+$/),
      ],
    }),
    description: new FormControl<string | null>(null, [Validators.maxLength(500)]),
    isPaid: new FormControl(true, { nonNullable: true }),
    isActive: new FormControl(true, { nonNullable: true }),
    genderEligibility: new FormControl<GenderEligibility>(
      GenderEligibility.All,
      { nonNullable: true },
    ),
  });

  ngOnInit(): void {
    if (this.isEditMode) {
      if (!Number.isInteger(this.leaveTypeId) || this.leaveTypeId <= 0) {
        this.cancel();
        return;
      }

      if (!this.canUpdate()) {
        this.cancel();
        return;
      }

      this.loadLeaveType();
      return;
    }

    if (!this.canCreate()) {
      this.cancel();
    }
  }

  private loadLeaveType(): void {
    this.store.dispatch(new LeaveTypeActions.GetById(this.leaveTypeId)).subscribe({
      next: () => {
        const leaveType = this.store.selectSnapshot(LeaveTypeSelectors.selectedLeaveType);
        if (!leaveType || leaveType.id !== this.leaveTypeId) {
          return;
        }
        console.log(leaveType, 'Leave Type');
        this.form.patchValue(leaveType);
        console.log(this.form.value, 'value');
      },
    });
  }

  submit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request: LeaveTypeCreateRequest = {
      ...value,
      name: value.name.trim(),
      code: value.code.trim(),
      description: value.description?.trim() || null,
      isPaid: value.isPaid,
    };

    const action = this.isEditMode
      ? new LeaveTypeActions.Update(this.leaveTypeId, {
          ...request,
          isActive: value.isActive,
        } satisfies LeaveTypeUpdateRequest)
      : new LeaveTypeActions.Create(request);

    this.store.dispatch(action).subscribe({
      next: () => {
        this.toaster.success(`Leave type ${this.isEditMode ? 'updated' : 'created'} successfully.`);
        this.cancel();
      },
      error: () => {},
    });
  }

  cancel(): void {
    this.router.navigate(['/leave-types']);
  }
}
