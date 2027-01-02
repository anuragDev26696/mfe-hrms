import { Component, inject, OnInit, signal } from '@angular/core';
import { HalfDayType, HolidayResponse, HolidayType, UserPermissions } from 'shared-api';
import { AuthSelectors, HolidayActions, HolidaySelectors } from 'shared-state';
import { ButtonDirective, Dialog, ProgressBar, SelectModule, ToasterService, FormFieldModule } from 'shared-ui';
import { HolidayFormDialog } from './holiday-form-dialog/holiday-form-dialog';
import { Store } from '@ngxs/store';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  imports: [ButtonDirective, ProgressBar, SelectModule, FormFieldModule, LucideDynamicIcon],
  selector: 'app-holiday-page',
  styleUrl: './holiday-page.scss',
  templateUrl: './holiday-page.html',
})
export class HolidayPage implements OnInit {
  private readonly store = inject(Store);
  private readonly dialog = inject(Dialog);
  private readonly toaster = inject(ToasterService);

  readonly holidays = this.store.selectSignal<HolidayResponse[]>(HolidaySelectors.holidays);
  readonly isLoading = this.store.selectSignal(HolidaySelectors.isLoading);
  readonly error = this.store.selectSignal(HolidaySelectors.error);
  readonly canManage = this.store.selectSignal(AuthSelectors.hasPermission(UserPermissions.HolidayManage));

  readonly year = signal(new Date().getFullYear());

  readonly years = Array.from(
    { length: 11 },
    (_, index) => new Date().getFullYear() - 5 + index,
  );

  ngOnInit(): void {
    this.loadHolidays();
  }

  loadHolidays(): void {
    this.store.dispatch(new HolidayActions.GetByYear(this.year())).subscribe();
  }

  changeYear(event: Event): void {
    const year = Number((event.target as HTMLSelectElement).value);

    if (Number.isInteger(year) && year >= 1900 && year <= 2100) {
      this.year.set(year);
      this.loadHolidays();
    }
  }

  openHolidayDialog(holiday: HolidayResponse | null = null): void {
    const ref= this.dialog.open(HolidayFormDialog, {
      width: 'min(32rem, 100dvw)',
      maxHeight: '100dvh',
      data: holiday,
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.toaster.success(holiday ? 'Holiday updated successfully.' : 'Holiday created successfully.');
        this.loadHolidays();
      }
    });
  }

  deleteHoliday(holiday: HolidayResponse): void {
    if (!confirm(`Are you sure you want to delete "${holiday.name}"?`)) {
      return;
    }

    this.store.dispatch(new HolidayActions.Delete(holiday.id)).subscribe({
      next: () => {
        this.toaster.success('Holiday deleted successfully.');
        this.loadHolidays();
      },
    });
  }

  formatDate(date: string): string {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  getHolidayType(type: HolidayType): string {
    const types: Record<HolidayType, string> = {
      [HolidayType.National]: 'National',
      [HolidayType.Religious]: 'Religious',
      [HolidayType.Festival]: 'Festival',
      [HolidayType.Company]: 'Company',
      [HolidayType.Other]: 'Other',
    };

    return types[type] ?? 'Other';
  }

  getHalfDayType(type: HalfDayType | null): string {
    switch (type) {
      case HalfDayType.FirstHalf:
        return 'First Half';

      case HalfDayType.SecondHalf:
        return 'Second Half';

      default:
        return '-';
    }
  }
}
