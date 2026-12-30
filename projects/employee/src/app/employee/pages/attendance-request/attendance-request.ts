import { Component, inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AttendanceRequestActions, AttendanceRequestSelectors } from 'shared-state';
import { AttendanceRequestCreateRequest, AttendanceRequestStatus, AttendanceSessionEndReason, getEndReasonLabel, getStatusLabel } from 'shared-api';
import { Store } from '@ngxs/store';
import { DatePipe } from '@angular/common';
import { ButtonDirective, FormFieldModule, SelectModule, ToasterService } from 'shared-ui';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  imports: [DatePipe, FormFieldModule, SelectModule, ButtonDirective, ReactiveFormsModule, LucideDynamicIcon],
  selector: 'app-attendance-request',
  styleUrl: './attendance-request.scss',
  templateUrl: './attendance-request.html',
})
export class AttendanceRequest implements OnInit {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);
  private readonly toaster = inject(ToasterService);

  readonly requests = this.store.selectSignal(AttendanceRequestSelectors.requests);
  readonly isLoading = this.store.selectSignal(AttendanceRequestSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(AttendanceRequestSelectors.isSaving);

  readonly status = AttendanceRequestStatus;
  readonly endReason = AttendanceSessionEndReason;
  getStatusLabel = getStatusLabel;
  getEndReasonLabel = getEndReasonLabel;

  readonly form = this.fb.group({
    attendanceDate: [this.getToday(), Validators.required],
    reason: ['', [Validators.required, Validators.maxLength(500)]],
    sessions: this.fb.array([this.createSessionGroup()]),
  });

  timelineError = '';

  get sessions(): FormArray {
    return this.form.controls.sessions;
  }

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.store.dispatch(new AttendanceRequestActions.Search({pageNumber: 1, pageSize: 10, orderBy: 'AppliedAt', orderDirection: 'desc'}));
  }

  addSession(): void {
    this.sessions.push(this.createSessionGroup());
  }

  removeSession(index: number): void {
    if (this.sessions.length <= 1) {
      return;
    }
    this.sessions.removeAt(index);
  }

  submit(): void {
    this.timelineError = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const attendanceDate = value.attendanceDate!;
    const sessions = value.sessions.map((session, index) => {
      const checkInAt = new Date(`${attendanceDate}T${session['checkInAt']}:00`).getTime();
      const checkOutAt = new Date(`${attendanceDate}T${session['checkOutAt']}:00`,).getTime();
      return {index, checkInAt, checkOutAt};
    });

    for (const session of sessions) {
      if (
        !Number.isFinite(session.checkInAt) ||
        !Number.isFinite(session.checkOutAt) ||
        session.checkInAt >= session.checkOutAt
      ) {
        this.timelineError = `Session ${session.index} must have a valid check-in time before its check-out time.`;
        return;
      }
    }
    // Validate overlapping sessions.
    for (let i = 0; i < sessions.length; i++) {
      for (let j = i + 1; j < sessions.length; j++) {
        const first = sessions[i];
        const second = sessions[j];
        if (
          first.checkInAt < second.checkOutAt && second.checkInAt < first.checkOutAt) {
          this.timelineError = `Session ${second.index + 1} overlaps with Session ${first.index + 1}.`;
          return;
        }
      }
    }

    const request: AttendanceRequestCreateRequest = {
      attendanceDate,
      reason: value.reason!.trim(),
      sessions: value.sessions.map((session) => ({
        checkInAt: new Date(`${attendanceDate}T${session['checkInAt']}:00`).toISOString(),
        checkOutAt: new Date(`${attendanceDate}T${session['checkOutAt']}:00`).toISOString(),
        endReason: session['endReason'],
      })),
    };

    this.store.dispatch(new AttendanceRequestActions.Create(request)).subscribe({
      next: () => {
        this.toaster.success('Attendance correction request submitted successfully.');
        this.resetForm();
        this.loadRequests();
      },
    });
  }

  resetForm(): void {
    this.form.reset({
      attendanceDate: this.getToday(),
      reason: '',
    });

    this.sessions.clear();
    this.sessions.push(this.createSessionGroup());

    this.timelineError = '';
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  private createSessionGroup(): FormGroup {
    return this.fb.group({
      checkInAt: ['', Validators.required],
      checkOutAt: ['', Validators.required],
      endReason: [null],
    });
  }

  private getToday(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
