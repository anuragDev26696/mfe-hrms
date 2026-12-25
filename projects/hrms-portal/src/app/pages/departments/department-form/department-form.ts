import { Component, inject, OnInit } from '@angular/core';
import { DepartmentActions, DepartmentSelectors } from 'shared-state';
import { DepartmentRequest } from 'shared-api';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngxs/store';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonDirective, FormFieldModule, SelectModule } from 'shared-ui';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  imports: [ReactiveFormsModule, ButtonDirective, FormFieldModule, LucideDynamicIcon, SelectModule],
  selector: 'app-department-form',
  styleUrl: './department-form.scss',
  templateUrl: './department-form.html',
})
export class DepartmentForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly selectedDepartment = this.store.selectSignal(DepartmentSelectors.selectedDepartment);
  readonly departments = this.store.selectSignal(DepartmentSelectors.departments);
  readonly isLoading = this.store.selectSignal(DepartmentSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(DepartmentSelectors.isSaving);
  readonly error = this.store.selectSignal(DepartmentSelectors.error);

  readonly departmentId = Number(this.route.snapshot.paramMap.get('id'));
  readonly isEditMode = Number.isInteger(this.departmentId) && this.departmentId > 0;

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    parentDepartmentId: [null as number | null],
    isActive: [true],
  });

  ngOnInit(): void {
    this.store.dispatch(
      new DepartmentActions.Search({
        pageNumber: 1,
        pageSize: 100,
        isDeleted: false,
        isActive: true,
        orderBy: 'name',
        orderDirection: 'asc',
      })
    ).subscribe();

    if (this.isEditMode) {
      this.loadDepartment();
    } else {
      this.store.dispatch(new DepartmentActions.ClearSelected());
    }
  }

  private loadDepartment(): void {
    this.store.dispatch(new DepartmentActions.GetById(this.departmentId)).subscribe({
      next: () => {
        const department = this.selectedDepartment();
        if (!department) {
          return;
        }

        this.form.patchValue({
          name: department.name,
          parentDepartmentId: department.parentDepartmentId,
          isActive: department.isActive,
        });
      },
    });
  }

  get parentDepartments() {
    return (this.departments()?.items ?? []).filter((department) => !department.isDeleted && department.id !== this.departmentId);
  }

  submit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const request: DepartmentRequest = {
      name: this.form.controls.name.value!.trim(),
      parentDepartmentId: this.form.controls.parentDepartmentId.value,
      isActive: this.form.controls.isActive.value ?? true,
    };

    const action = this.isEditMode
      ? new DepartmentActions.Update(this.departmentId, request)
      : new DepartmentActions.Create(request);

    this.store.dispatch(action).subscribe({
      next: () => {
        this.router.navigate(['/departments']);
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/departments']);
  }
}
