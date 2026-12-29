import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthSelectors, EmployeeActions, EmployeeSelectors, RoleSelectors } from 'shared-state';
import { EmployeeResponse, EmployeeSearchRequest, PagedData } from 'shared-api';
import { ButtonDirective, Checkbox, FormFieldModule, MenuModule, ProgressBar, SelectModule, ToasterService } from 'shared-ui';
import { LucideDynamicIcon } from '@lucide/angular';
import { finalize } from 'rxjs';

@Component({
  imports: [ButtonDirective, FormFieldModule, SelectModule, LucideDynamicIcon, Checkbox, MenuModule, ProgressBar],
  selector: 'app-employees',
  styleUrl: './employees.scss',
  templateUrl: './employees.html',
})
export class Employees implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly toaster = inject(ToasterService);

  readonly employees = this.store.selectSignal<PagedData<EmployeeResponse> | null>(EmployeeSelectors.employees);
  readonly isLoading = this.store.selectSignal(EmployeeSelectors.isLoading);
  readonly importedResult = this.store.selectSignal(EmployeeSelectors.importedResult);
  readonly roles = this.store.selectSignal(RoleSelectors.roles);
  readonly availableRoles = computed(() => (this.roles() ?? []).filter(role => role.name.toLowerCase() !== 'superadmin'));

  readonly roleEditorEmployeeId = signal<number | null>(null);
  readonly selectedRoleIds = signal<number[]>([]);
  readonly selectedPrimaryRoleId = signal<number | null>(null);
  readonly isExporting = signal(false);
  readonly isImporting = signal(false);
  readonly importErrors = computed(() => this.importedResult().importErrors);
  readonly selectedResignationEmployeeId = signal<number | null>(null);
  readonly resignationDate = signal('');
  
  hasAccess(permission: string) {
    return this.store.selectSnapshot(AuthSelectors.hasPermission(permission));
  }

  readonly filter = signal<EmployeeSearchRequest>({pageNumber: 1, pageSize: 10, orderBy: 'name', orderDirection: 'asc'});
  readonly isActive = signal<string>('all');
  readonly changingStatusEmployeeId = signal<number | null>(null);
  readonly deletingEmployeeId = signal<number | null>(null);
  readonly resigningEmployeeId = signal<number | null>(null);
  readonly assigningRolesEmployeeId = signal<number | null>(null);

  readonly pageNumbers = computed(() => {
    const totalPages = this.employees()?.totalPages ?? 0;
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  });

  ngOnInit(): void {
    this.search();
  }

  search(): void {
    const request: EmployeeSearchRequest = {
      ...this.filter(),
      ...(this.isActive() === 'all' ? {} :{isActive: this.isActive() === 'active'}),
    };
    this.store.dispatch(new EmployeeActions.Search(request)).subscribe();
  }

  onKeywordChange(value: string): void {
    this.filter.update(pre => ({...pre, keyword: value?.trim(), pageNumber: 1}));
    this.search();
  }

  onActiveChange(value: unknown): void {
    this.isActive.set(value as string);
    this.filter.update(pre => ({ ...pre, pageNumber: 1 }));
    this.search();
  }

  onDeletedChange(value: boolean): void {
    this.filter.update(pre => ({...pre, isDeleted: value, pageNumber: 1}));
    this.search();
  }

  goToPage(page: number): void {
    this.filter.update(pre => ({...pre, pageNumber: page}));
    this.search();
  }

  createEmployee(): void {
    this.router.navigate(['/employees/create']);
  }

  viewEmployee(id: number): void {
    this.router.navigate(['/employees', id]);
  }

  editEmployee(id: number): void {
    this.router.navigate(['/employees', id, 'edit']);
  }

  changeAccountStatus(id: number, isActive: boolean): void {
    this.changingStatusEmployeeId.set(id);
    this.store.dispatch(new EmployeeActions.ChangeAccountStatus(id, { isActive })).pipe(
      finalize(() => {
        console.log("Before", this.changingStatusEmployeeId());
        this.changingStatusEmployeeId.set(null);
        console.log("After", this.changingStatusEmployeeId());
      }),
    ).subscribe({
      next: () => {
        this.toaster.success(`Employee account ${isActive ? 'activated' : 'deactivated'} successfully.`);
      },
    });
  }

  deleteEmployee(id: number): void {
    if (!confirm('Are you sure you want to delete this employee?')) {
      return;
    }
    this.deletingEmployeeId.set(id);
    this.store.dispatch(new EmployeeActions.Delete(id)).pipe(
      finalize(() => this.deletingEmployeeId.set(null)),
    ).subscribe({
      next: () => this.toaster.success('Employee deleted successfully.'),
    });
  }

  resignEmployee(id: number, resignationDate: string): void {
    this.resigningEmployeeId.set(id);
    this.store.dispatch(new EmployeeActions.Resign(id, { resignationDate })).pipe(
      finalize(() => this.resigningEmployeeId.set(null)),
    ).subscribe({
      next: () => {
        this.toaster.success('Employee resignation updated successfully.');
        this.closeResignationDialog();
      },
    });
  }

  assignRoles(id: number, roleIds: number[], primaryRoleId: number): void {
    this.assigningRolesEmployeeId.set(id);
    this.store.dispatch(new EmployeeActions.AssignRoles(id, {roleIds, primaryRoleId})).pipe(
      finalize(() => this.assigningRolesEmployeeId.set(null)),
    ).subscribe({
      next: () =>{
        this.toaster.success('Employee roles assigned successfully.');
        this.closeRoleAssignment();
      },
    });
  }

  openRoleAssignment(employee: EmployeeResponse): void {
    this.roleEditorEmployeeId.set(employee.id);
    this.selectedRoleIds.set(employee.roles.map(role => role.id));
    this.selectedPrimaryRoleId.set(employee.primaryRoleId);
  }

  readonly today = new Date()?.toISOString().split('T')[0];
  openResignationDialog(employeeId: number): void {
    this.selectedResignationEmployeeId.set(employeeId);
    this.resignationDate.set(new Date().toISOString().slice(0, 10));
  }

  closeResignationDialog(): void {
    this.selectedResignationEmployeeId.set(null);
    this.resignationDate.set('');
  }

  submitResignation(): void {
    const employeeId = this.selectedResignationEmployeeId();
    const date = this.resignationDate();

    if (!employeeId || !date) return;

    this.resignEmployee(employeeId, date);
  }

  closeRoleAssignment(): void {
    this.roleEditorEmployeeId.set(null);
    this.selectedRoleIds.set([]);
    this.selectedPrimaryRoleId.set(null);
  }

  onRoleSelectionChange(roleId: number, checked: boolean): void {
    const roleIds = this.selectedRoleIds();
    if (checked) {
      this.selectedRoleIds.set([...roleIds, roleId]);
      if (!this.selectedPrimaryRoleId()) {
        this.selectedPrimaryRoleId.set(roleId);
      }
      return;
    }
    const updatedRoleIds = roleIds.filter(id => id !== roleId);
    this.selectedRoleIds.set(updatedRoleIds);
    if (this.selectedPrimaryRoleId() === roleId) {
      this.selectedPrimaryRoleId.set(updatedRoleIds[0] ?? null);
    }
  }

  saveRoleAssignment(): void {
    const employeeId = this.roleEditorEmployeeId();
    const roleIds = this.selectedRoleIds();
    const primaryRoleId = this.selectedPrimaryRoleId();

    if (employeeId === null || !roleIds.length || primaryRoleId === null || !roleIds.includes(primaryRoleId)) {
      return;
    }
    this.assignRoles(employeeId, roleIds, primaryRoleId);
  }

  primaryRoleChange(event: unknown): void {
    this.selectedPrimaryRoleId.set(event as number)
  }

  importEmployees(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    input.value = '';
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      this.toaster.error('Only .xlsx files are supported.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.toaster.error('File size must not exceed 5 MB.');
      return;
    }
    this.isImporting.set(true);

    this.store.dispatch(new EmployeeActions.Import(file)).pipe(
      finalize(() => this.isImporting.set(false)),
    ).subscribe({
      next: () => {
        const {importedCount} = this.importedResult();
        this.toaster.success(`${importedCount ?? 0} employees imported successfully.`);
      },
      error: () => {
        this.toaster.error('Employee import failed. Please check the validation errors.');
      },
    });
  }

  exportEmployees(): void {
    this.isExporting.set(true);
    this.store.dispatch(new EmployeeActions.Export()).pipe(
      finalize(() => this.isExporting.set(false)),
    ).subscribe({
      next: () => {
        this.toaster.success('Employees exported successfully.');
      },
      error: () => {
        this.toaster.error('Failed to export employees.');
      },
    });
  }
}
