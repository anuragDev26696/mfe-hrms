import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngxs/store';
import { ShiftChangeRequest, ShiftChangeRequestStatus } from 'shared-api';
import { ShiftActions, ShiftSelectors, ShiftChangeRequestActions, ShiftChangeRequestSelectors, EmployeeSelectors, EmployeeActions} from 'shared-state';
import { ButtonDirective, Dialog, FormFieldModule, ProgressBar, SelectModule } from 'shared-ui';
import { ShiftChangeReview } from './shift-change-review/shift-change-review';

@Component({
  imports: [ReactiveFormsModule, FormsModule, ButtonDirective, FormFieldModule, SelectModule, ProgressBar],
  selector: 'app-shift-change-requests',
  styleUrl: './shift-change-requests.scss',
  templateUrl: './shift-change-requests.html',
})
export class ShiftChangeRequests implements OnInit {
  private readonly store = inject(Store);
  private readonly dialog = inject(Dialog);

  readonly requests = this.store.selectSignal<ShiftChangeRequest[]>(ShiftChangeRequestSelectors.requests);
  readonly isLoading = this.store.selectSignal(ShiftChangeRequestSelectors.isLoading);
  readonly error = this.store.selectSignal(ShiftChangeRequestSelectors.error);
  readonly employees = this.store.selectSignal(EmployeeSelectors.employees);
  readonly shifts = this.store.selectSignal(ShiftSelectors.shifts);
  readonly isShiftLoading = this.store.selectSignal(ShiftSelectors.isLoading);
  readonly availableShifts = computed(() => (this.shifts()?.items ?? []).filter((shift) => shift.isActive));

  readonly status = ShiftChangeRequestStatus;

  readonly employeeId = signal<number>(0);
  readonly shiftId = signal<number>(0);
  readonly selectedStatus = signal<number>(0);

  ngOnInit(): void {
    this.store.dispatch([
      new EmployeeActions.Search({
        pageNumber: 1,
        pageSize: 100,
        orderBy: 'name',
        orderDirection: 'asc',
        isActive: true,
      }),
      new ShiftActions.Search({
        pageNumber: 1,
        pageSize: 100,
        isActive: true,
      }),
    ]).subscribe();
    this.search();
  }

  search(): void {
    this.store.dispatch(
      new ShiftChangeRequestActions.Search({
        employeeId: this.employeeId() || null,
        requestedShiftId: this.shiftId() || null,
        status: this.selectedStatus() ? this.selectedStatus() as ShiftChangeRequestStatus : null,
      }),
    ).subscribe();
  }

  openReview(request: ShiftChangeRequest): void {
    if (request.status !== ShiftChangeRequestStatus.Pending) {
      return;
    }
    const ref = this.dialog.open(ShiftChangeReview, {
      maxWidth: '900px',
      data: request
    });
  }

  statusLabel(status: ShiftChangeRequestStatus): string {
    return ShiftChangeRequestStatus[status];
  }
}
