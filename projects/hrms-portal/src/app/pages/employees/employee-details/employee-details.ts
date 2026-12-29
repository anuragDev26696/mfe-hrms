import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { EmployeeActions, EmployeeSelectors } from 'shared-state';
import { ButtonDirective, ProgressSpinner } from 'shared-ui';

@Component({
  imports: [ButtonDirective, DatePipe, ProgressSpinner],
  selector: 'app-employee-details',
  styleUrl: './employee-details.scss',
  templateUrl: './employee-details.html',
})
export class EmployeeDetails {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly employee = this.store.selectSignal(EmployeeSelectors.selectedEmployee);
  readonly isLoading = this.store.selectSignal(EmployeeSelectors.isLoading);
  readonly error = this.store.selectSignal(EmployeeSelectors.error);

  readonly employeeId = Number(this.route.snapshot.paramMap.get('id'));

  constructor() {
    if (!Number.isInteger(this.employeeId) || this.employeeId <= 0) {
      this.backToEmployees();
      return;
    }

    if (this.employee()?.id !== this.employeeId) {
      this.store.dispatch(new EmployeeActions.GetById(this.employeeId)).subscribe();
    }
  }

  editEmployee(): void {
    this.router.navigate(['/employees', this.employeeId, 'edit']);
  }

  backToEmployees(): void {
    this.router.navigate(['/employees']);
  }
}
