import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Auth, MfeCommunication } from 'shared-auth';

@Component({
  selector: 'app-employee-home',
  standalone: false,
  styleUrl: './employee-home.scss',
  templateUrl: './employee-home.html',
})
export class EmployeeHome {
  readonly auth: Auth = inject(Auth);
  private readonly destroyRef = inject(DestroyRef);
  readonly receivedMessage = signal<string | null>(null);
  readonly mfeCommunication = inject(MfeCommunication);

  constructor() {
    this.mfeCommunication.on('SHELL_MESSAGE').pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      this.receivedMessage.set(event.payload?.message ?? '');
    });
    this.mfeCommunication.on('EMPLOYEE_CREATED').pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      console.log(`[Employee] Employee event received: ${event.payload.employeeName} (${event.payload.employeeId})`);
    });
  }

  notifyShell(): void {
    this.mfeCommunication.publish({
      type: 'EMPLOYEE_MESSAGE',
      payload: {
        message: 'Hello Shell! Message from Employee.',
      },
    });
  }
  notifyDepartment(): void {
    this.mfeCommunication.publish({
      type: 'EMPLOYEE_TO_DEPARTMENT',
      payload: {
        message: 'Hello Department! Message directly from Employee.',
      },
    });
  }
  notifyEmployeeCreated(): void {
    this.mfeCommunication.publish({
      type: 'EMPLOYEE_CREATED',
      payload: {
        employeeId: 'EMP-101',
        employeeName: 'Rahul',
      },
    });
  }
}
