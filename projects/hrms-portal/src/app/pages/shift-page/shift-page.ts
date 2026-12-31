import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Shift, ShiftCreateRequest, ShiftWorkingDay } from 'shared-api';
import { ButtonDirective, Dialog, FormFieldModule, ProgressBar, SelectModule } from 'shared-ui';
import { AuthSelectors, ShiftActions, ShiftSelectors } from 'shared-state';
import { Store } from '@ngxs/store';
import { LucideDynamicIcon } from '@lucide/angular';
import { ShiftFormDialog } from './shift-form-dialog/shift-form-dialog';

interface WorkingDayOption {
  label: string;
  value: ShiftWorkingDay;
}

@Component({
  imports: [FormsModule, FormFieldModule, SelectModule, ButtonDirective, ProgressBar, LucideDynamicIcon],
  selector: 'app-shift-page',
  styleUrl: './shift-page.scss',
  templateUrl: './shift-page.html',
})
export class ShiftPage implements OnInit {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(Dialog)

  readonly shifts = this.store.selectSignal(ShiftSelectors.shifts);
  readonly isLoading = this.store.selectSignal(ShiftSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(ShiftSelectors.isSaving);
  readonly error = this.store.selectSignal(ShiftSelectors.error);

  readonly canCreate = this.store.selectSignal(AuthSelectors.hasPermission('Shift.Create'));
  readonly canUpdate = this.store.selectSignal(AuthSelectors.hasPermission('Shift.Update'));
  readonly canChangeStatus = this.store.selectSignal(AuthSelectors.hasPermission('Shift.StatusChange'));

  readonly ShiftWorkingDay = ShiftWorkingDay;
  readonly workingDays: WorkingDayOption[] = [
    { label: 'Monday', value: ShiftWorkingDay.Monday },
    { label: 'Tuesday', value: ShiftWorkingDay.Tuesday },
    { label: 'Wednesday', value: ShiftWorkingDay.Wednesday },
    { label: 'Thursday', value: ShiftWorkingDay.Thursday },
    { label: 'Friday', value: ShiftWorkingDay.Friday },
    { label: 'Saturday', value: ShiftWorkingDay.Saturday },
    { label: 'Sunday', value: ShiftWorkingDay.Sunday },
  ];

  keyword = '';
  activeFilter: boolean | null = true;

  ngOnInit(): void {
    this.loadShifts();
  }

  loadShifts(): void {
    this.store.dispatch(
      new ShiftActions.Search({
        keyword: this.keyword || null,
        ...(this.activeFilter !== null ? {isActive: this.activeFilter} : {}),
        pageNumber: 1,
        pageSize: 100,
        orderBy: 'Name',
        orderDirection: 'asc',
      })
    );
  }

  search(): void {
    this.loadShifts();
  }

  setActiveFilter(value: unknown): void {
    this.activeFilter = value as boolean | null;
    this.loadShifts();
  }

  protected openShiftDialog(data: Shift | null = null): void {
    this.dialog.open(ShiftFormDialog, {
      maxWidth: '42rem',
      maxHeight: '100dvh',
      data
    }).afterClosed().subscribe();
  }

  toggleStatus(shift: Shift): void {
    this.store.dispatch(new ShiftActions.UpdateStatus(shift.id, {
      isActive: !shift.isActive,
    }));
  }

  getWorkingDaysLabel(value: number): string {
    return this.workingDays
      .filter((day) => (value & day.value) !== 0)
      .map((day) => day.label.substring(0, 3))
      .join(', ');
  }

  getDurationLabel(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  }
}
