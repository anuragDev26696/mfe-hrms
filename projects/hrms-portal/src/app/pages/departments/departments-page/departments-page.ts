import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { DepartmentActions, DepartmentSelectors } from 'shared-state';
import { Department, DepartmentSearchDto, PagedData } from 'shared-api';
import { ButtonDirective, FormFieldModule, SelectModule } from 'shared-ui';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  imports: [FormsModule, FormFieldModule, LucideDynamicIcon, SelectModule, ButtonDirective],
  selector: 'app-departments-page',
  styleUrl: './departments-page.scss',
  templateUrl: './departments-page.html',
})
export class DepartmentsPage implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  readonly departments = this.store.selectSignal<PagedData<Department> | null>(DepartmentSelectors.departments);
  readonly isLoading = this.store.selectSignal(DepartmentSelectors.isLoading);
  readonly restoringDepartmentId = this.store.selectSignal(DepartmentSelectors.restoringDepartmentId);
  readonly error = this.store.selectSignal(DepartmentSelectors.error);

  readonly keyword = signal('');
  readonly isActive = signal<string>('all');
  readonly isDeleted = signal(false);

  readonly pageNumbers = computed(() => {
    const totalPages = this.departments()?.totalPages ?? 0;
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  });

  ngOnInit(): void {
    this.search(1);
  }

  search(pageNumber = 1): void {
    const request: DepartmentSearchDto = {
      keyword: this.keyword().trim() || undefined,
      pageNumber,
      pageSize: 10,
      isDeleted: this.isDeleted(),
      isActive: this.isActive() === 'all' ? undefined : this.isActive() === 'active',
      orderBy: 'name',
      orderDirection: 'asc',
    };

    this.store.dispatch(new DepartmentActions.Search(request)).subscribe();
  }

  onKeywordChange(value: string): void {
    this.keyword.set(value);
    this.search(1);
  }

  onActiveChange(value: string): void {
    this.isActive.set(value);
    this.search(1);
  }

  onDeletedChange(value: boolean): void {
    this.isDeleted.set(value);
    this.search(1);
  }

  goToPage(page: number): void {
    this.search(page);
  }

  createDepartment(): void {
    this.router.navigate(['/departments/new']);
  }

  editDepartment(id: number): void {
    this.router.navigate(['/departments', id, 'edit']);
  }

  restoreDepartment(id: number): void {
    if (!confirm('Are you sure you want to restore this department?')) {
      return;
    }

    this.store.dispatch(new DepartmentActions.Restore(id)).subscribe();
  }
}
