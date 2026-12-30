import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { AttendanceActions, AttendanceSelectors } from 'shared-state';
import { AttendanceSessionEndReason, AttendanceStatus } from 'shared-api';
import { DatePipe } from '@angular/common';
import { ButtonDirective, FormField, FormFieldModule, SelectModule } from 'shared-ui';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [DatePipe, ButtonDirective, FormsModule, FormFieldModule, SelectModule, FormField],
  selector: 'app-attendance',
  styleUrl: './attendance.scss',
  templateUrl: './attendance.html',
})
export class Attendance implements OnInit {
  private readonly store = inject(Store);

  readonly today = this.store.selectSignal(AttendanceSelectors.today);
  readonly attendances = this.store.selectSignal(AttendanceSelectors.attendances);
  readonly isTodayLoading = this.store.selectSignal(AttendanceSelectors.isTodayLoading);
  readonly isLoading = this.store.selectSignal(AttendanceSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(AttendanceSelectors.isSaving);
  readonly error = this.store.selectSignal(AttendanceSelectors.error);

  readonly EndReason = AttendanceSessionEndReason;

  checkInRemarks = '';
  checkOutRemarks = '';
  endReason: AttendanceSessionEndReason | null = null;

  ngOnInit(): void {
    this.loadToday();
    this.loadHistory();
  }

  loadToday(): void {
    this.store.dispatch(new AttendanceActions.GetToday()).subscribe();
  }

  loadHistory(): void {
    const today = this.getLocalDate();
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - 29);

    this.store.dispatch(
      new AttendanceActions.Search({
        pageNumber: 1,
        pageSize: 30,
        fromDate: this.formatLocalDate(fromDate),
        toDate: today,
        orderBy: 'AttendanceDate',
        orderDirection: 'desc',
      }),
    ).subscribe();
  }

  checkIn(): void {
    this.store.dispatch(
      new AttendanceActions.CheckIn({
        remarks: this.checkInRemarks.trim() || null,
      }),
    ).subscribe({
      next: () => {
        this.checkInRemarks = '';
        this.loadHistory();
      },
    });
  }

  checkOut(): void {
    this.store.dispatch(
      new AttendanceActions.CheckOut({
        endReason: this.endReason,
        remarks: this.checkOutRemarks.trim() || null,
      }),
    ).subscribe({
      next: () => {
        this.checkOutRemarks = '';
        this.endReason = null;
        this.loadHistory();
      },
    });
  }

  getStatusLabel(status: AttendanceStatus): string {
    switch (status) {
      case AttendanceStatus.Present:
        return 'Present';
      case AttendanceStatus.Absent:
        return 'Absent';
      case AttendanceStatus.HalfDay:
        return 'Half Day';
      case AttendanceStatus.OnLeave:
        return 'On Leave';
      case AttendanceStatus.Holiday:
        return 'Holiday';
      case AttendanceStatus.WeeklyOff:
        return 'Weekly Off';
      default:
        return 'Unknown';
    }
  }

  getEndReasonLabel(reason: AttendanceSessionEndReason | null): string {
    if (reason === null) return 'Not specified';

    switch (reason) {
      case AttendanceSessionEndReason.LunchBreak:
        return 'Lunch Break';
      case AttendanceSessionEndReason.TeaBreak:
        return 'Tea Break';
      case AttendanceSessionEndReason.PersonalBreak:
        return 'Personal Break';
      case AttendanceSessionEndReason.OfficialWork:
        return 'Official Work';
      case AttendanceSessionEndReason.EndOfDay:
        return 'End of Day';
      case AttendanceSessionEndReason.Other:
        return 'Other';
      default:
        return 'Not specified';
    }
  }

  formatMinutes(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  }

  private getLocalDate(): string {
    return this.formatLocalDate(new Date());
  }

  private formatLocalDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
