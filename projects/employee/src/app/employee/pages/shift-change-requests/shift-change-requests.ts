import { Component, computed, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngxs/store';
import { ShiftChangeRequest, ShiftChangeRequestStatus } from 'shared-api';
import { ShiftActions, ShiftSelectors, ShiftChangeRequestActions, ShiftChangeRequestSelectors} from 'shared-state';
import { ButtonDirective, FormFieldModule, SelectModule, ProgressBar } from 'shared-ui';

@Component({
  imports: [ReactiveFormsModule, ButtonDirective, FormFieldModule, SelectModule, ProgressBar],
  selector: 'app-shift-change-requests',
  styleUrl: './shift-change-requests.scss',
  templateUrl: './shift-change-requests.html',
})
export class ShiftChangeRequests implements OnInit {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);

  readonly requests = this.store.selectSignal<ShiftChangeRequest[]>(ShiftChangeRequestSelectors.myRequests);
  readonly isLoading = this.store.selectSignal(ShiftChangeRequestSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(ShiftChangeRequestSelectors.isSaving);
  readonly error = this.store.selectSignal(ShiftChangeRequestSelectors.error);
  readonly shifts = this.store.selectSignal(ShiftSelectors.shifts);
  readonly isShiftLoading = this.store.selectSignal(ShiftSelectors.isLoading);
  readonly availableShifts = computed(() => (this.shifts()?.items ?? []).filter((shift) => shift.isActive));

  readonly today = this.getToday();

  readonly form = this.fb.nonNullable.group({
    requestedShiftId: [0, [Validators.required, Validators.min(1)]],
    effectiveFrom: ['', Validators.required],
    reason: ['', [Validators.required, Validators.maxLength(1000)]],
  });

  readonly status = ShiftChangeRequestStatus;

  ngOnInit(): void {
    this.store.dispatch([
      new ShiftActions.Search({
        pageNumber: 1,
        pageSize: 100,
        isActive: true,
      }),
      new ShiftChangeRequestActions.GetMyRequests(),
    ]).subscribe();
  }

  submit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.dispatch(new ShiftChangeRequestActions.Create(this.form.getRawValue())).subscribe(() => {
      if (!this.error()) {
        this.form.reset({
          requestedShiftId: 0,
          effectiveFrom: '',
          reason: '',
        });
        this.store.dispatch(new ShiftChangeRequestActions.GetMyRequests()).subscribe();
      }
    });
  }

  cancelRequest(id: number): void {
    if (this.isSaving()) return;
    this.store.dispatch(new ShiftChangeRequestActions.Cancel(id)).subscribe();
  }

  statusLabel(status: ShiftChangeRequestStatus): string {
    return ShiftChangeRequestStatus[status];
  }

  private getToday(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
