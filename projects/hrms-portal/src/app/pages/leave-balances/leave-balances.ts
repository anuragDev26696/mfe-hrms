import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngxs/store';
import { LeaveBalanceActions, LeaveBalanceSelectors, LeaveTypeActions, LeaveTypeSelectors, AuthSelectors, LeaveCreditSelectors, LeaveCreditActions } from 'shared-state';
import { ButtonDirective, ToasterService, FormFieldModule, SelectModule } from 'shared-ui';
import { LeaveBalanceResponse, LeaveBalanceSearchRequest, PagedData, UserPermissions } from 'shared-api';

@Component({
  imports: [FormsModule, ButtonDirective, FormFieldModule, SelectModule],
  selector: 'app-leave-balances',
  styleUrl: './leave-balances.scss',
  templateUrl: './leave-balances.html',
})
export class LeaveBalances implements OnInit {
  private readonly store = inject(Store);
  private readonly toaster = inject(ToasterService);

  readonly balances = this.store.selectSignal<PagedData<LeaveBalanceResponse> | null>(LeaveBalanceSelectors.balances);
  readonly isLoading = this.store.selectSignal(LeaveBalanceSelectors.isLoading);
  readonly isGenerating = this.store.selectSignal(LeaveBalanceSelectors.isGenerating);
  readonly generatedCount = this.store.selectSignal(LeaveBalanceSelectors.generatedCount);
  readonly leaveTypes = this.store.selectSignal(LeaveTypeSelectors.leaveTypes);
  readonly manageAccess = this.store.selectSignal(AuthSelectors.hasPermission(UserPermissions.LeaveBalanceManage));
  readonly isProcessingCredits = this.store.selectSignal(LeaveCreditSelectors.isProcessing);
  readonly processedCreditCount = this.store.selectSignal(LeaveCreditSelectors.processedCount);
  readonly creditError = this.store.selectSignal(LeaveCreditSelectors.error);

  readonly creditYear = signal(new Date().getFullYear());
  readonly creditMonth = signal(new Date().getMonth() + 1);
  readonly employeeId = signal<number | null>(null);
  readonly leaveTypeId = signal<number | null>(null);
  readonly year = signal(new Date().getFullYear());

  readonly pageSize = 10;
  readonly pageNumbers = computed(() => {
    const totalPages = this.balances()?.totalPages ?? 0;
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  });

  ngOnInit(): void {
    if (this.leaveTypes() === null) {
      this.store.dispatch(new LeaveTypeActions.Load()).subscribe();
    }
    this.search(1);
  }

  search(page: number): void {
    const request: LeaveBalanceSearchRequest = {
      employeeId: this.employeeId(),
      leaveTypeId: this.leaveTypeId(),
      year: this.year() || null,
      page,
      pageSize: this.pageSize,
    };
    this.store.dispatch(new LeaveBalanceActions.Search(request)).subscribe();
  }

  onEmployeeIdChange(value: number | string | null): void {
    const id = value === null || value === '' ? null : Number(value);
    this.employeeId.set(id !== null && Number.isInteger(id) && id > 0 ? id : null);
  }

  onLeaveTypeChange(value: string | number | null): void {
    this.leaveTypeId.set(value === null || value === '' ? null : Number(value));
  }

  onYearChange(value: number | string | null): void {
    const year = Number(value);
    this.year.set(Number.isInteger(year) && year >= 1900 && year <= 2100 ? year : new Date().getFullYear());
  }

  applyFilters(): void {
    this.search(1);
  }

  clearFilters(): void {
    this.employeeId.set(null);
    this.leaveTypeId.set(null);
    this.year.set(new Date().getFullYear());
    this.search(1);
  }

  generateAnnualBalances(): void {
    const selectedYear = this.year();
    if (!this.manageAccess()) {
      return;
    }
    if (!confirm(`Generate annual leave balances for ${selectedYear}?`)) {
      return;
    }

    this.store.dispatch(
      new LeaveBalanceActions.GenerateAnnualBalances(selectedYear),
    ).subscribe({
      next: () => {
        const count = this.generatedCount() ?? 0;
        this.toaster.success(`${count} leave balance${count === 1 ? '' : 's'} generated successfully.`);
      },
    });
  }

  processYearlyCredits(): void {
    const year = this.creditYear();
    this.store.dispatch(new LeaveCreditActions.ProcessYearlyCredits(year),).subscribe({
      next: () => {
        this.toaster.success(`${this.processedCreditCount() ?? 0} yearly leave credits processed successfully.`);
      },
    });
  }

  processMonthlyCredits(): void {
    const year = this.creditYear();
    const month = this.creditMonth();
    this.store.dispatch(new LeaveCreditActions.ProcessMonthlyCredits(year, month)).subscribe({
      next: () => {
        this.toaster.success(`${this.processedCreditCount() ?? 0} monthly leave credits processed successfully.`);
      },
    });
  }

  trackByBalance(_index: number, balance: LeaveBalanceResponse): number {
    return balance.id;
  }
}
