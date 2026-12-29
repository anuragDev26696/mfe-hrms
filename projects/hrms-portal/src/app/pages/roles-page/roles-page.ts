import { Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { Store } from '@ngxs/store';
import { ButtonDirective, ProgressBar } from 'shared-ui';
import { AuthSelectors, RoleActions, RoleSelectors } from 'shared-state';
import { UserPermissions } from 'shared-api';
import { Router } from '@angular/router';

@Component({
  imports: [ButtonDirective, LucideDynamicIcon, ProgressBar],
  selector: 'app-roles-page',
  styleUrl: './roles-page.scss',
  templateUrl: './roles-page.html',
})
export class RolesPage {
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  readonly roles = this.store.selectSignal(RoleSelectors.roles);
  readonly isLoading = this.store.selectSignal(RoleSelectors.isLoading);
  readonly error = this.store.selectSignal(RoleSelectors.error);
  readonly updateAccess = this.store.selectSignal(AuthSelectors.hasPermission(UserPermissions.RoleUpdate));

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.store.dispatch(new RoleActions.Load()).subscribe();
  }

  managePermissions(roleId: number): void {
    this.router.navigate(['/roles', roleId, 'permissions']);
  }
}
