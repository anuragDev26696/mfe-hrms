import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { ReligionResponse } from 'shared-api';
import { AuthSelectors, ReligionActions, ReligionSelectors } from 'shared-state';
import { ButtonDirective, Dialog, ProgressBar, ToasterService } from 'shared-ui';
import { ReligionFormDialog } from './religion-form-dialog/religion-form-dialog';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  imports: [ButtonDirective, ProgressBar, LucideDynamicIcon],
  selector: 'app-religion-page',
  styleUrl: './religion-page.scss',
  templateUrl: './religion-page.html',
})
export class ReligionPage implements OnInit {
  private readonly store = inject(Store);
  private readonly dialog = inject(Dialog);
  private readonly toaster = inject(ToasterService);

  readonly religions = this.store.selectSignal<ReligionResponse[]>(ReligionSelectors.religions);
  readonly isLoading = this.store.selectSignal(ReligionSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(ReligionSelectors.isSaving);
  readonly includeInactive = this.store.selectSignal(ReligionSelectors.includeInactive);
  readonly error = this.store.selectSignal(ReligionSelectors.error);
  readonly canManage = this.store.selectSignal(AuthSelectors.hasPermission('Holiday.Manage'));

  ngOnInit(): void {
    this.loadReligions();
  }

  loadReligions(): void {
    this.store.dispatch(new ReligionActions.Load(this.includeInactive(), true)).subscribe();
  }

  toggleInactive(): void {
    const includeInactive = !this.includeInactive();
    this.store.dispatch(new ReligionActions.Load(includeInactive, true)).subscribe();
  }

  openReligionDialog(religion: ReligionResponse | null = null): void {
    if (!this.canManage()) {
      return;
    }

    const ref = this.dialog.open(ReligionFormDialog, {
      width: 'min(32rem, 100dvw)',
      maxHeight: '100dvh',
      data: religion,
    });

    ref.afterClosed().subscribe(saved => {
      if (saved) {
        this.toaster.success(religion ? 'Religion updated successfully.' : 'Religion created successfully.');
        this.loadReligions();
      }
    });
  }

  updateStatus(religion: ReligionResponse): void {
    if (!this.canManage() || this.isSaving()) {
      return;
    }

    const nextStatus = !religion.isActive;
    const actionText = nextStatus ? 'activate' : 'deactivate';

    if (!confirm(`Are you sure you want to ${actionText} "${religion.name}"?`)) {
      return;
    }

    this.store.dispatch(new ReligionActions.UpdateStatus(religion.id, nextStatus)).subscribe({
      next: () => {
        this.toaster.success(`Religion ${nextStatus ? 'activated' : 'deactivated'} successfully.`);
        this.loadReligions();
      },
    });
  }
}
