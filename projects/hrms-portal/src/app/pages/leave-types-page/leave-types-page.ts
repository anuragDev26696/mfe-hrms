import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';

import { LeaveTypeResponse } from 'shared-api';
import { AuthSelectors, LeaveTypeActions, LeaveTypeSelectors } from 'shared-state';
import { ButtonDirective, ToasterService } from 'shared-ui';

@Component({
  imports: [ButtonDirective],
  selector: 'app-leave-types-page',
  styleUrl: './leave-types-page.scss',
  templateUrl: './leave-types-page.html',
})
export class LeaveTypesPage implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly toaster = inject(ToasterService);

  readonly leaveTypes = this.store.selectSignal(LeaveTypeSelectors.leaveTypes);
  readonly isLoading = this.store.selectSignal(LeaveTypeSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(LeaveTypeSelectors.isSaving);
  readonly error = this.store.selectSignal(LeaveTypeSelectors.error);

  readonly canCreate = this.store.selectSignal(AuthSelectors.hasPermission('LeaveType.Create'));
  readonly canUpdate = this.store.selectSignal(AuthSelectors.hasPermission('LeaveType.Update'));
  readonly canDelete = this.store.selectSignal(AuthSelectors.hasPermission('LeaveType.Delete'));

  ngOnInit(): void {
    this.store.dispatch(new LeaveTypeActions.Load()).subscribe();
  }

  createLeaveType(): void {
    this.router.navigate(['/leave-types/new']);
  }

  editLeaveType(leaveType: LeaveTypeResponse): void {
    this.router.navigate(['/leave-types', leaveType.id, 'edit']);
  }

  deleteLeaveType(leaveType: LeaveTypeResponse): void {
    if (!this.canDelete() || this.isSaving()) {
      return;
    }

    if (!confirm(`Are you sure you want to delete "${leaveType.name}"?`)) {
      return;
    }

    this.store.dispatch(new LeaveTypeActions.Delete(leaveType.id)).subscribe({
      next: () => {
        this.toaster.success('Leave type deleted successfully.');
      }
    });
  }
}
