import { Component, computed, inject, OnInit } from '@angular/core';
import { AuthSelectors, LeavePolicyActions, LeavePolicySelectors, LeaveTypeActions, LeaveTypeSelectors } from 'shared-state';
import { LeaveCreditFrequency, LeaveCreditTiming, LeavePolicyCreateRequest, LeavePolicyResponse, LeavePolicyUpdateRequest, UserPermissions } from "shared-api";
import { ButtonDirective, Checkbox, FormFieldModule, ProgressSpinner, SelectModule, ToasterService } from 'shared-ui';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule, ButtonDirective, ProgressSpinner, FormFieldModule, Checkbox, SelectModule],
  selector: 'app-leave-policy-form',
  styleUrl: './leave-policy-form.scss',
  templateUrl: './leave-policy-form.html',
})
export class LeavePolicyForm implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toaster = inject(ToasterService);

  readonly leavePolicyId = Number(this.route.snapshot.paramMap.get('id'));
  readonly isEditMode = this.route.snapshot.paramMap.has('id');

  readonly LeaveCreditFrequency = LeaveCreditFrequency;
  readonly LeaveCreditTiming = LeaveCreditTiming;

  readonly leaveTypes = computed(() => {
    const list = this.store.selectSignal(LeaveTypeSelectors.leaveTypes);
    return list()?.filter(lt => lt.isActive);
  });
  readonly isLoading = this.store.selectSignal(LeavePolicySelectors.isLoading);
  readonly isSaving = this.store.selectSignal(LeavePolicySelectors.isSaving);
  readonly canManage = this.store.selectSignal(AuthSelectors.hasPermission(UserPermissions.LeavePolicyManage));

  readonly form = new FormGroup({
    leaveTypeId: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    year: new FormControl(new Date().getFullYear(), {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1900), Validators.max(2100)],
    }),
    annualAllocation: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(365)],
    }),
    creditFrequency: new FormControl(LeaveCreditFrequency.Yearly, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    creditTiming: new FormControl(LeaveCreditTiming.EndOfPeriod, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    allowCarryForward: new FormControl(false, { nonNullable: true }),
    maxCarryForwardDays: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.min(0), Validators.max(365)],
    }),
    isActive: new FormControl(true, { nonNullable: true }),
  });

  ngOnInit(): void {
    if (!this.canManage()) {
      this.cancel();
      return;
    }
    this.store.dispatch([
      new LeaveTypeActions.Load(),
      new LeavePolicyActions.ClearSelected()
    ]).subscribe();

    if (this.isEditMode) {
      if (!Number.isInteger(this.leavePolicyId) || this.leavePolicyId <= 0) {
        this.cancel();
        return;
      }
      this.loadPolicy();
      return;
    }
  }

  private loadPolicy(): void {
    this.store.dispatch(new LeavePolicyActions.GetById(this.leavePolicyId)).subscribe({
      next: () => {
        const policy = this.store.selectSnapshot(LeavePolicySelectors.selectedLeavePolicy);
        if (!policy || policy.id !== this.leavePolicyId) {
          return;
        }
        this.patchForm(policy);
      },
    });
  }

  private patchForm(policy: LeavePolicyResponse): void {
    this.form.patchValue(policy);
  }

  onCarryForwardChange(): void {
    const allowed = this.form.controls.allowCarryForward.value;
    const maxDays = this.form.controls.maxCarryForwardDays;
    if (allowed) {
      maxDays.setValidators([Validators.required, Validators.min(0), Validators.max(365)]);
    } else {
      maxDays.setValue(0);
      maxDays.clearValidators();
    }
    maxDays.updateValueAndValidity();
  }

  submit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    if (value.leaveTypeId === null) {
      this.form.controls.leaveTypeId.markAsTouched();
      return;
    }

    const request: LeavePolicyCreateRequest = {
      ...value,
      leaveTypeId: value.leaveTypeId,
      maxCarryForwardDays: value.allowCarryForward ? value.maxCarryForwardDays : 0,
    };

    const action = this.isEditMode
      ? new LeavePolicyActions.Update(this.leavePolicyId, {
          ...request,
          isActive: value.isActive,
        } satisfies LeavePolicyUpdateRequest)
      : new LeavePolicyActions.Create(request);

    this.store.dispatch(action).subscribe({
      next: () => {
        this.toaster.success(`Leave policy ${this.isEditMode ? 'updated' : 'created'} successfully.`);
        this.cancel();
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/leave-policies']);
  }
}
