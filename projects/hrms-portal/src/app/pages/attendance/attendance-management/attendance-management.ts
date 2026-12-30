import { Component, inject, OnInit } from '@angular/core';
import { AttendanceActions, AttendanceRequestActions, AttendanceRequestSelectors, AttendanceSelectors } from 'shared-state';
import { AttendanceManualMarkRequest, AttendanceRequestApproveRequest, AttendanceRequestRejectRequest, AttendanceRequestStatus, AttendanceSearchRequest, AttendanceSessionEndReason, AttendanceStatus } from 'shared-api';
import { Store } from '@ngxs/store';
import { DatePipe } from '@angular/common';
import { ButtonDirective, FormFieldModule, SelectModule } from 'shared-ui';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  imports: [DatePipe, ButtonDirective, FormFieldModule, SelectModule, LucideDynamicIcon],
  selector: 'app-attendance-management',
  styleUrl: './attendance-management.scss',
  templateUrl: './attendance-management.html',
})
export class AttendanceManagement implements OnInit {
  private readonly store = inject(Store);

  readonly requests = this.store.selectSignal(AttendanceRequestSelectors.requests);
  readonly isLoading = this.store.selectSignal(AttendanceRequestSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(AttendanceRequestSelectors.isSaving);
  readonly reviewingRequestId = this.store.selectSignal(AttendanceRequestSelectors.reviewingRequestId);

  readonly attendanceRecords = this.store.selectSignal(AttendanceSelectors.attendances);
  readonly isAttendanceLoading = this.store.selectSignal(AttendanceSelectors.isLoading);
  readonly attendanceError = this.store.selectSignal(AttendanceSelectors.error);

  attendanceFilters: AttendanceSearchRequest = {
    keyword: null,
    employeeId: null,
    fromDate: null,
    toDate: null,
    status: null,
    pageNumber: 1,
    pageSize: 20,
    orderBy: 'AttendanceDate',
    orderDirection: 'desc',
  };

  readonly attendanceStatus = AttendanceStatus;
  readonly status = AttendanceRequestStatus;
  readonly reviewRemarks: Record<number, string> = {};
  readonly sessionEndReason = AttendanceSessionEndReason;

  manualAttendance = {
    employeeId: null as number | null,
    attendanceDate: this.getToday(),
    status: AttendanceStatus.Present,
    remarks: '',
    sessions: [
      {
        checkInAt: '',
        checkOutAt: '',
        endReason: null as AttendanceSessionEndReason | null,
        remarks: '',
      },
    ],
  };

  manualAttendanceError = '';
  showManualAttendanceForm = false;

  ngOnInit(): void {
    this.loadPendingRequests();
    this.searchAttendance();
  }

  searchAttendance(): void {
    const payload: AttendanceSearchRequest = {
      ...this.attendanceFilters,
      pageNumber: 1,
      pageSize: 20,
    };
    this.store.dispatch(new AttendanceActions.Search(payload));
  }

  clearAttendanceFilters(): void {
    this.attendanceFilters = {
      keyword: null,
      employeeId: null,
      fromDate: null,
      toDate: null,
      status: null,
      pageNumber: 1,
      pageSize: 20,
      orderBy: 'AttendanceDate',
      orderDirection: 'desc',
    };
    this.searchAttendance();
  }

  loadPendingRequests(): void {
    this.store.dispatch(
      new AttendanceRequestActions.Search({
        pageNumber: 1,
        pageSize: 20,
        status: AttendanceRequestStatus.Pending,
        orderBy: 'AppliedAt',
        orderDirection: 'desc',
      }),
    );
  }
  approve(requestId: number): void {
    const request: AttendanceRequestApproveRequest = {
      reviewRemarks: this.reviewRemarks[requestId]?.trim() || null,
    };
    this.store.dispatch(new AttendanceRequestActions.Approve(requestId, request));
  }

  reject(requestId: number): void {
    const remarks = this.reviewRemarks[requestId]?.trim();
    if (!remarks) {
      return;
    }
    const request: AttendanceRequestRejectRequest = {
      reviewRemarks: remarks,
    };
    this.store.dispatch(new AttendanceRequestActions.Reject(requestId, request));
  }

  getToday(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
    // return [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0'),].join('-');
  }

  addManualSession(): void {
    this.manualAttendance.sessions.push({
      checkInAt: '',
      checkOutAt: '',
      endReason: null,
      remarks: '',
    });
  }

  removeManualSession(index: number): void {
    if (this.manualAttendance.sessions.length > 1) {
      this.manualAttendance.sessions.splice(index, 1);
    }
  }

  resetManualAttendance(): void {
    this.manualAttendance = {
      employeeId: null,
      attendanceDate: this.getToday(),
      status: AttendanceStatus.Present,
      remarks: '',
      sessions: [
        {
          checkInAt: '',
          checkOutAt: '',
          endReason: null,
          remarks: '',
        },
      ],
    };

    this.manualAttendanceError = '';
  }

  submitManualAttendance(): void {
    this.manualAttendanceError = '';

    const form = this.manualAttendance;
    const requiresSessions  = form.status === AttendanceStatus.Present || form.status === AttendanceStatus.HalfDay;

    if (!form.employeeId || form.employeeId <= 0 || !form.attendanceDate) {
      this.manualAttendanceError = 'Employee ID and attendance date are required.';
      return;
    }

    if (requiresSessions && !this.manualAttendance.sessions.length) {
      this.manualAttendanceError = 'At least one session is required.';
      return;
    }

    const timeline = form.sessions.map((session) => ({
      checkInAt: new Date(session.checkInAt).getTime(),
      checkOutAt: new Date(session.checkOutAt).getTime(),
    }));

    for (let i = 0; i < timeline.length; i++) {
      const current = timeline[i];

      if (!Number.isFinite(current.checkInAt) || !Number.isFinite(current.checkOutAt) || current.checkInAt >= current.checkOutAt) {
        this.manualAttendanceError = `Session ${i + 1} must have a valid check-in and check-out time.`;
        return;
      }

      if (i > 0 && current.checkInAt < timeline[i - 1].checkOutAt) {
        this.manualAttendanceError = `Session ${i + 1} overlaps with the previous session.`;
        return;
      }
    }

    const payload: AttendanceManualMarkRequest = {
      employeeId: form.employeeId,
      attendanceDate: form.attendanceDate,
      status: form.status,
      remarks: form.remarks.trim() || null,
      sessions: requiresSessions 
        ? form.sessions.map((session) => ({
            checkInAt: new Date(session.checkInAt).toISOString(),
            checkOutAt: new Date(session.checkOutAt).toISOString(),
            endReason: session.endReason,
            remarks: session.remarks.trim() || null,
          }))
        : [],
    };

    this.store.dispatch(new AttendanceActions.MarkAttendance(payload)).subscribe({
      next: () => {
        this.resetManualAttendance();
        this.showManualAttendanceForm = false;
        this.searchAttendance();
      },
    });
  }
}
