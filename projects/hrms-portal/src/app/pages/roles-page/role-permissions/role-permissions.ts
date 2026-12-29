import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { ButtonDirective, Checkbox, ProgressBar, ToasterService } from 'shared-ui';
import { RoleActions, RoleSelectors } from 'shared-state';
import { Permission } from 'shared-api';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

interface PermissionGroup {
  resource: string;
  permissions: Permission[];
}

@Component({
  imports: [ButtonDirective, Checkbox, LucideDynamicIcon],
  selector: 'app-role-permissions',
  styleUrl: './role-permissions.scss',
  templateUrl: './role-permissions.html',
})
export class RolePermissions implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toaster = inject(ToasterService);

  readonly roleId = Number(this.route.snapshot.paramMap.get('id'));

  readonly roles = this.store.selectSignal(RoleSelectors.roles);
  readonly permissions = this.store.selectSignal(RoleSelectors.selectedRolePermissions);
  readonly loadingRoleId = this.store.selectSignal(RoleSelectors.loadingPermissionsRoleId);
  readonly savingRoleId = this.store.selectSignal(RoleSelectors.savingPermissionsRoleId);
  readonly error = this.store.selectSignal(RoleSelectors.error);
  readonly selectedPermissionIds = signal<number[]>([]);
  readonly role = computed(() => this.roles()?.find(role => role.id === this.roleId) ?? null);

  readonly permissionGroups = computed<PermissionGroup[]>(() => {
    const permissions = this.permissions() ?? [];
    const groups = new Map<string, Permission[]>();

    for (const permission of permissions) {
      const resource = permission.resource || 'Other';
      const group = groups.get(resource) ?? [];
      group.push(permission);
      groups.set(resource, group);
    }
    return Array.from(groups, ([resource, items]) => ({
      resource,
      permissions: items,
    }));
  });
  readonly isLoading = computed(() => this.loadingRoleId() === this.roleId);
  readonly isSaving = computed(() => this.savingRoleId() === this.roleId);
  
  selectedCount(group: PermissionGroup): number {
    const selectedIds = new Set(this.selectedPermissionIds());
    return group.permissions.filter(permission => selectedIds.has(permission.id)).length;
  }

  ngOnInit(): void {
    if (!Number.isInteger(this.roleId) || this.roleId <= 0) {
      this.back();
      return;
    }
    this.loadPermissions();
  }

  loadPermissions(): void {
    this.store.dispatch(new RoleActions.LoadPermissions(this.roleId, true)).subscribe({
      next: () => {
        const permissions = this.store.selectSnapshot(RoleSelectors.selectedRolePermissions) ?? [];
        this.selectedPermissionIds.set(permissions.map(permission => permission.id));
      },
    });
  }

  togglePermission(permissionId: number, checked: boolean): void {
    this.selectedPermissionIds.update(ids => {
      if (checked) {
        return ids.includes(permissionId) ? ids : [...ids, permissionId];
      }
      return ids.filter(id => id !== permissionId);
    });
  }

  selectAll(): void {
    const ids = (this.permissions() ?? []).map(permission => permission.id);
    this.selectedPermissionIds.set(ids);
  }

  clearAll(): void {
    this.selectedPermissionIds.set([]);
  }

  isGroupChecked(group: PermissionGroup): boolean {
    const selectedCount = group.permissions.filter(permission => this.selectedPermissionIds().includes(permission.id)).length;
    return selectedCount === group.permissions.length;
  }

  isGroupIndeterminate(group: PermissionGroup): boolean {
    const selectedCount = group.permissions.filter(permission => this.selectedPermissionIds().includes(permission.id)).length;
    return selectedCount > 0 && selectedCount < group.permissions.length;
  }

  toggleGroup(group: PermissionGroup, checked: boolean): void {
    const groupIds = new Set(group.permissions.map(permission => permission.id));
    this.selectedPermissionIds.update(current => {
      const remaining = current.filter(id => !groupIds.has(id));
      return checked ? [...remaining, ...groupIds] : remaining;
    });
  }

  save(): void {
    const request = {
      permissionIds: this.selectedPermissionIds(),
    };
    this.store.dispatch(new RoleActions.AssignPermissions(this.roleId, request)).subscribe({
      next: () => {
        this.toaster.success('Role permissions updated successfully.');
        this.loadPermissions();
      },
    });
  }

  back(): void {
    this.router.navigate(['/roles']);
  }
}
