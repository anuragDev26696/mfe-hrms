import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { EmployeeActions, EmployeeSelectors, ShiftActions, ShiftRosterActions, ShiftRosterSelectors, ShiftSelectors } from 'shared-state';
import { Dialog, ButtonDirective, FormFieldModule, ProgressBar, SelectModule, TooltipDirective } from 'shared-ui';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngxs/store';
import { LucideDynamicIcon } from '@lucide/angular';
import { EmployeeShiftAssignment, Shift, ShiftWorkingDay } from 'shared-api';

@Component({
  imports: [FormsModule, ButtonDirective, FormFieldModule, SelectModule, ProgressBar, TooltipDirective],
  selector: 'app-shift-roster-page',
  styleUrl: './shift-roster-page.scss',
  templateUrl: './shift-roster-page.html',
})
export class ShiftRosterPage implements OnInit {
  private readonly store = inject(Store);

  readonly assignments = this.store.selectSignal(ShiftRosterSelectors.assignments);
  readonly isLoading = this.store.selectSignal(ShiftRosterSelectors.isLoading,);
  readonly error = this.store.selectSignal(ShiftRosterSelectors.error);
  readonly employees = this.store.selectSignal(EmployeeSelectors.employees);
  readonly isEmployeeLoading = this.store.selectSignal(EmployeeSelectors.isLoading);
  readonly shifts = this.store.selectSignal(ShiftSelectors.shifts);
  readonly isShiftLoading = this.store.selectSignal(ShiftSelectors.isLoading);

  readonly selectedEmployeeId = signal<number>(0);
  readonly selectedShiftId = signal<number>(0);
  readonly currentMonth = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  readonly weekDays = [ 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  readonly employeeOptions = computed(() => this.employees()?.items ?? []);
  readonly shiftOptions = computed(() => this.shifts()?.items ?? []);

  readonly monthLabel = computed(() =>
    this.currentMonth().toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    }),
  );

  readonly calendarDays = computed(() => {
    const month = this.currentMonth();
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);

    // Convert Sunday-first JS index to Monday-first calendar index.
    const leadingDays = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const days: (Date | null)[] = [];

    for (let i = 0; i < leadingDays; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(month.getFullYear(), month.getMonth(), day));
    }

    while (days.length % 7 !== 0) {
      days.push(null);
    }
    return days;
  });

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

  previousMonth(): void {
    const month = this.currentMonth();
    this.currentMonth.set(new Date(month.getFullYear(), month.getMonth() - 1, 1));
    this.search();
  }

  nextMonth(): void {
    const month = this.currentMonth();
    this.currentMonth.set(new Date(month.getFullYear(), month.getMonth() + 1, 1));
    this.search();
  }

  goToToday(): void {
    const today = new Date();
    this.currentMonth.set(new Date(today.getFullYear(), today.getMonth(), 1));
    this.search();
  }

  onEmployeeChange(employeeId: number): void {
    this.selectedEmployeeId.set(Number(employeeId));
    this.search();
  }

  onShiftChange(shiftId: number): void {
    this.selectedShiftId.set(Number(shiftId));
    this.search();
  }

  search(): void {
    const month = this.currentMonth();
    const fromDate = this.toDateString(new Date(month.getFullYear(), month.getMonth(), 1));
    const toDate = this.toDateString(new Date(month.getFullYear(), month.getMonth() + 1, 0));

    this.store.dispatch(new ShiftRosterActions.Search({
      fromDate,
      toDate,
      employeeId: this.selectedEmployeeId() || null,
      shiftId: this.selectedShiftId() || null,
    })).subscribe();
  }

  getAssignmentsForDay(date: Date): EmployeeShiftAssignment[] {
    return this.assignments().filter((assignment) => {
      const dateString = this.toDateString(date);
      if (
        assignment.effectiveFrom > dateString ||
        (assignment.effectiveTo && assignment.effectiveTo < dateString)
      ) {
        return false;
      }
      const shift = this.getShift(assignment.shiftId);
      return shift ? this.isWorkingDay(shift.workingDays, date) : true;
    });
  }

  getShift(shiftId: number): Shift | undefined {
    return this.shiftOptions().find((shift) => shift.id === shiftId);
  }

  isWorkingDay(workingDays: ShiftWorkingDay, date: Date): boolean {
    // ShiftWorkingDay uses Monday = 1, Tuesday = 2, ... Sunday = 64.
    const dayIndex = (date.getDay() + 6) % 7;
    const dayFlag = 1 << dayIndex;

    return (workingDays & dayFlag) !== 0;
  }

  isToday(date: Date): boolean {
    const today = new Date();

    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  }

  trackAssignment(_index: number, assignment: EmployeeShiftAssignment): number {
    return assignment.id;
  }

  private toDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
