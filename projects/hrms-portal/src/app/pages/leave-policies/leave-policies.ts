import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthSelectors, LeavePolicyActions, LeavePolicySelectors } from 'shared-state';
import { UserPermissions } from "shared-api";
import { ButtonDirective, ProgressBar, ToasterService } from 'shared-ui';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  imports: [ButtonDirective, ProgressBar, LucideDynamicIcon],
  selector: 'app-leave-policies',
  styleUrl: './leave-policies.scss',
  templateUrl: './leave-policies.html',
})
export class LeavePolicies implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly toaster = inject(ToasterService);

  readonly leavePolicies = this.store.selectSignal(LeavePolicySelectors.leavePolicies);
  readonly isLoading = this.store.selectSignal(LeavePolicySelectors.isLoading);
  readonly isSaving = this.store.selectSignal(LeavePolicySelectors.isSaving);
  readonly error = this.store.selectSignal(LeavePolicySelectors.error);
  readonly canManage = this.store.selectSignal(AuthSelectors.hasPermission(UserPermissions.LeavePolicyManage));

  ngOnInit(): void {
    this.store.dispatch(new LeavePolicyActions.Load()).subscribe();
  }

  createPolicy(): void {
    this.router.navigate(['/leave-policies/new']);
  }

  editPolicy(id: number): void {
    this.router.navigate(['/leave-policies', id, 'edit']);
  }

  deletePolicy(id: number, leaveTypeName: string, year: number): void {
    if (!this.canManage()) return;
    if (!confirm(`Delete ${leaveTypeName} policy for ${year}?`)) {
      return;
    }

    this.store.dispatch(new LeavePolicyActions.Delete(id)).subscribe({
      next: () => {
        this.toaster.success('Leave policy deactivated successfully.');
      },
    });
  }
}
