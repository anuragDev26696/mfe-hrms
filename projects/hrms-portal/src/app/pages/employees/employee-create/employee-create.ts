import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngxs/store';

import { DepartmentActions, DepartmentSelectors, EmployeeActions, EmployeeSelectors, RoleActions, RoleSelectors } from 'shared-state';
import { EmployeeCreateRequest } from 'shared-api';
import { ToasterService } from 'shared-ui';
import { EmployeeForm } from '../components/employee-form/employee-form';

@Component({
  imports: [EmployeeForm],
  selector: 'app-employee-create',
  styleUrl: './employee-create.scss',
  templateUrl: './employee-create.html',
})
export class EmployeeCreate implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toaster = inject(ToasterService);

  readonly employeeId = Number(this.route.snapshot.paramMap.get('id'));
  readonly isEditMode = this.route.snapshot.paramMap.has('id');

  readonly employee = this.store.selectSignal(EmployeeSelectors.selectedEmployee);
  readonly isLoading = this.store.selectSignal(EmployeeSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(EmployeeSelectors.isSaving);
  readonly error = this.store.selectSignal(EmployeeSelectors.error);

  constructor() {
    if (!this.isEditMode) return;
    if (!Number.isInteger(this.employeeId) || this.employeeId <= 0) {
      this.cancel();
      return;
    }
    if (this.employee()?.id !== this.employeeId) {
      this.store.dispatch(new EmployeeActions.GetById(this.employeeId)).subscribe();
    }
  }

  ngOnInit(): void {
    const roles = this.store.selectSnapshot(RoleSelectors.roles);
    if(!roles?.length){
      this.store.dispatch(new RoleActions.Load()).subscribe();
    }
    const departments = this.store.selectSnapshot(DepartmentSelectors.departments);
    const {keyword, pageNumber=1} = this.store.selectSnapshot(DepartmentSelectors.filters);
    if(!departments?.items?.length || pageNumber > 1 || !!keyword?.trim()){
      this.store.dispatch(new DepartmentActions.Search({pageNumber:1, pageSize: 100, isActive: true, isDeleted: false})).subscribe();
    }
  }

  submit(request: EmployeeCreateRequest): void {
    const action = this.isEditMode ? new EmployeeActions.Update(this.employeeId, request) : new EmployeeActions.Create(request);
    this.store.dispatch(action).subscribe({
      next: () => {
        this.toaster.success(this.isEditMode ? 'Employee updated successfully.' : 'Employee created successfully.');
        this.router.navigate(['/employees']);
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/employees']);
  }
}