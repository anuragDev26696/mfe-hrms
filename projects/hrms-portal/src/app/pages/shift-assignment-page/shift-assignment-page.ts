import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { EmployeeActions, EmployeeSelectors, ShiftAssignmentActions, ShiftAssignmentSelectors } from 'shared-state';
import { Dialog, ButtonDirective, FormFieldModule, ProgressBar, SelectModule } from 'shared-ui';
import { ShiftAssignmentDialog } from './shift-assignment-dialog/shift-assignment-dialog';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngxs/store';
import { LucideDynamicIcon } from '@lucide/angular';
import { EmployeeSearchRequest, EmployeeShiftAssignment } from 'shared-api';


@Component({
  imports: [ButtonDirective, FormsModule, LucideDynamicIcon, FormFieldModule, SelectModule, ProgressBar],
  selector: 'app-shift-assignment-page',
  styleUrl: './shift-assignment-page.scss',
  templateUrl: './shift-assignment-page.html',
})
export class ShiftAssignmentPage implements OnInit {
  private readonly store = inject(Store);
  private readonly dialog = inject(Dialog);
  private readonly destroyRef = inject(DestroyRef);

  readonly employeeId = signal<number | null>(null);
  readonly history = this.store.selectSignal<EmployeeShiftAssignment[]>(ShiftAssignmentSelectors.history);
  readonly historyEmployeeId = this.store.selectSignal(ShiftAssignmentSelectors.historyEmployeeId);
  readonly isLoading = this.store.selectSignal(ShiftAssignmentSelectors.isLoading);
  readonly error = this.store.selectSignal(ShiftAssignmentSelectors.error);
  readonly employees = this.store.selectSignal(EmployeeSelectors.employees);
  readonly isEmployeeLoading = this.store.selectSignal(EmployeeSelectors.isLoading);
  readonly employeeOptions = computed(() => this.employees()?.items ?? []);

  ngOnInit(): void {
    const request: EmployeeSearchRequest = {
      pageNumber: 1,
      pageSize: 100,
      orderBy: 'name',
      orderDirection: 'asc',
      isActive: true,
    };
    this.store.dispatch(new EmployeeActions.Search(request));
  }

  onEmployeeChange(value: unknown): void {
    const employeeId = (value as number|null);
    this.employeeId.set((employeeId || 0) > 0 ? employeeId : null);
    if (employeeId !== null && employeeId > 0) {
      this.loadHistory();
    } else {
      this.store.dispatch(new ShiftAssignmentActions.Clear());
    }
  }

  loadHistory(): void {
    const id = this.employeeId();
    if (!id || id <= 0) {
      return;
    }
    this.store.dispatch(new ShiftAssignmentActions.GetHistory(id));
  }

  openAssignDialog(): void {
    const id = this.employeeId()
    if (!id || id <= 0) {
      return;
    }

    const dialogRef = this.dialog.open(ShiftAssignmentDialog, {
      width: 'min(32rem, 100dvw)',
      maxWidth: '32rem',
      data: { employeeId: id },
    });

    dialogRef.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((assigned) => {
      if (assigned) {
        this.loadHistory();
      }
    });
  }

  formatTime(time: string): string {
    if (!time) return '';

    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatDate(date: string): string {
    return new Date(`${date}T00:00:00`).toLocaleDateString();
  }
}
