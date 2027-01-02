import { Component, computed, effect, input, output, inject } from '@angular/core';
import { AbstractControl, FormArray, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Store } from '@ngxs/store';

import { DepartmentSelectors, ReligionActions, ReligionSelectors, RoleSelectors } from 'shared-state';
import { Department, EmployeeCreateRequest, EmployeeResponse, ReligionResponse } from 'shared-api';
import { ButtonDirective, Checkbox, FormFieldModule, SelectModule } from 'shared-ui';

@Component({
  selector: 'app-employee-form',
  imports: [ReactiveFormsModule, ButtonDirective, SelectModule, FormFieldModule, Checkbox],
  templateUrl: './employee-form.html',
})
export class EmployeeForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly store = inject(Store);

  readonly employee = input<EmployeeResponse | null>(null);
  readonly saving = input(false);

  readonly submitted = output<EmployeeCreateRequest>();
  readonly cancelled = output<void>();

  readonly roles = computed(() => {
    const roles = this.store.selectSignal(RoleSelectors.roles);
    return roles()?.filter(r => r.name.toLowerCase() !== 'superadmin') ?? [];
  });
  readonly departments = computed(() => this.store.selectSignal(DepartmentSelectors.departments)()?.items?.filter(d => d.isActive && !d.isDeleted) ?? []);
  readonly topLevelDepartments = computed(() => this.departments().filter(department => !department.parentDepartmentId));
  readonly isReligionLoading = this.store.selectSignal(ReligionSelectors.isLoading);
  readonly religions = computed(() => {
    const allList = this.store.selectSignal<ReligionResponse[]>(ReligionSelectors.religions);
    return allList().filter(r => r.isActive);
  });

  private readonly primaryDepartmentValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const departments = control.getRawValue();
    if (!departments.length) {
      return { required: true };
    }
    const primaryCount = departments.filter((department: { isPrimary: boolean }) => department.isPrimary).length;
    return primaryCount === 1 ? null : { exactlyOnePrimary: true };
  };

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    mobile: ['', [Validators.required, Validators.maxLength(20)]],

    primaryRoleId: this.fb.control<number | null>(null, {validators: [Validators.required, Validators.min(1)]}),
    roleIds: this.fb.control<number[]>([]),

    designation: [''],
    gender: this.fb.control<'Male' | 'Female' | 'Other' | null>(null),
    religionId: this.fb.control<number | null>(null),
    dateOfBirth: this.fb.control<string | null>(null),
    joiningDate: this.fb.control<string | null>(null),
    employeeId: [''],
    resignationDate: this.fb.control<string | null>(null),
    isActive: this.fb.control(true),

    departments: this.fb.array<FormGroup>([], {
      validators: [this.primaryDepartmentValidator],
    }),
  });

  private readonly defaultEmployeeRoleEffect = effect(() => {
    if (this.employee()) {
      return;
    }
    const employeeRole = this.roles().find(role => role.name.toLowerCase() === 'employee');
    if (!employeeRole) return;
    this.form.patchValue({
      roleIds: [employeeRole.id],
      primaryRoleId: employeeRole.id,
    });
  });

  constructor() {
    this.store.dispatch(new ReligionActions.Load(false)).subscribe();
    effect(() => {
      const employee = this.employee();

      if (employee) {
        this.patchEmployee(employee);
      } else {
        this.resetForm();
      }
    });
  }

  get departmentControls(): FormArray {
    return this.form.controls.departments;
  }

  getSubDepartments(departmentId: number): Department[] {
    return this.departments().filter(
      department => department.parentDepartmentId === departmentId,
    );
  }

  addDepartment(): void {
    this.departmentControls.push(this.createDepartmentGroup());
  }

  removeDepartment(index: number): void {
    this.departmentControls.removeAt(index);
  }

  setPrimaryDepartment(index: number): void {
    this.departmentControls.controls.forEach((control, currentIndex) => {
      control.patchValue({
        isPrimary: currentIndex === index,
      });
    });
  }

  onDepartmentChange(index: number, departmentId: unknown): void {
    this.departmentControls.at(index).patchValue({
      departmentId,
      subDepartmentId: null,
    });
  }

  onRoleChange(roleIds: unknown): void {
    const employeeRoleId = this.roles().find(role => role.name.toLowerCase() === 'employee')?.id;
    const selectedRoleIds = [
      ...new Set([
        ...(roleIds as number[]),
        ...(employeeRoleId ? [employeeRoleId] : []),
      ]),
    ];
    this.form.controls.roleIds.setValue(selectedRoleIds);
    const primaryRoleId = this.form.controls.primaryRoleId.value;
    if(!primaryRoleId) return;
    if (!selectedRoleIds.includes(primaryRoleId ?? 0)) {
      this.form.controls.primaryRoleId.setValue(selectedRoleIds[0] ?? null);
    }
  }

  submit(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    if(value.primaryRoleId == null) return;
    const request: EmployeeCreateRequest = {
      ...value,
      primaryRoleId: value.primaryRoleId,
      departments: value.departments.map(department => ({
        departmentId: Number(department['departmentId']),
        subDepartmentId: department['subDepartmentId'] ? Number(department['subDepartmentId']) : null,
        isPrimary: department['isPrimary'],
      })),
    };

    this.submitted.emit(request);
  }

  cancel(): void {
    this.cancelled.emit();
  }

  private createDepartmentGroup(
    departmentId: number | null = null,
    subDepartmentId: number | null = null,
    isPrimary = false,
  ): FormGroup {
    return this.fb.group({
      departmentId: [departmentId, [Validators.required, Validators.min(1)]],
      subDepartmentId: [subDepartmentId],
      isPrimary: [isPrimary],
    });
  }

  private patchEmployee(employee: EmployeeResponse): void {
    this.form.patchValue({
      ...employee,
      roleIds: employee.roles.map(role => role.id),
      designation: employee.designation ?? '',
      employeeId: employee.employeeId ?? '',
    });

    this.departmentControls.clear();

    employee.departments.forEach(department => {
      this.departmentControls.push(
        this.createDepartmentGroup(
          department.departmentId,
          department.subDepartmentId,
          department.isPrimary,
        ),
      );
    });
  }

  private resetForm(): void {
    this.form.reset({
      name: '',
      email: '',
      mobile: '',
      primaryRoleId: null,
      roleIds: [],
      designation: '',
      gender: null,
      religionId: null,
      dateOfBirth: null,
      joiningDate: null,
      employeeId: '',
      resignationDate: null,
      isActive: true,
    });

    this.departmentControls.clear();
    this.addDepartment();
  }
}