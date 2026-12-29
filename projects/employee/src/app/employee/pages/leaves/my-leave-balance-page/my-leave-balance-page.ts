import { Component, inject, OnInit, signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { LeaveBalanceActions, LeaveBalanceSelectors } from 'shared-state';
import { LeaveApprovalAction, LeaveRequestStatus } from 'shared-api';
import { DatePipe, NgClass } from '@angular/common';
import { ButtonDirective, FormFieldModule, ProgressBar } from 'shared-ui';

@Component({
  imports: [ProgressBar, ButtonDirective, FormFieldModule],
  selector: 'app-my-leave-balance-page',
  styleUrl: './my-leave-balance-page.scss',
  templateUrl: './my-leave-balance-page.html',
})
export class MyLeaveBalancePage implements OnInit {
  private readonly store = inject(Store);

  readonly currentYear = new Date().getFullYear();
  readonly selectedYear = signal(this.currentYear);
  readonly balances = this.store.selectSignal(LeaveBalanceSelectors.balances);
  readonly isLoading = this.store.selectSignal(LeaveBalanceSelectors.isLoading);
  readonly error = this.store.selectSignal(LeaveBalanceSelectors.error);

  ngOnInit(): void {
    this.loadBalances();
  }

  loadBalances(): void {
    this.store.dispatch(
      new LeaveBalanceActions.Search({
        year: this.selectedYear(),
        page: 1,
        pageSize: 100,
      }),
    );
  }

  onYearChange(value: string): void {
    const year = Number(value);

    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
      return;
    }

    this.selectedYear.set(year);
    this.loadBalances();
  }
}
