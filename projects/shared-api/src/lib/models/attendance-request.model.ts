
import { APIFilter } from './api.model';
import { AttendanceSessionEndReason } from './attendance.model';

export enum AttendanceRequestStatus {
  Pending = 1,
  Approved = 2,
  Rejected = 3,
  Cancelled = 4,
}

export interface AttendanceRequestSession {
  id: number;
  sessionNumber: number;
  checkInAt: string;
  checkOutAt: string;
  endReason: AttendanceSessionEndReason | null;
}

export interface AttendanceRequest {
  id: number;
  employeeId: number;
  attendanceDate: string;
  reason: string;
  status: AttendanceRequestStatus;
  appliedAt: string;
  reviewedAt: string | null;
  reviewedBy: number | null;
  reviewedByName: string | null;
  reviewRemarks: string | null;
  sessions: AttendanceRequestSession[];
}

export interface AttendanceRequestSessionRequest {
  checkInAt: string;
  checkOutAt: string;
  endReason?: AttendanceSessionEndReason | null;
}

export interface AttendanceRequestCreateRequest {
  attendanceDate: string;
  reason: string;
  sessions: AttendanceRequestSessionRequest[];
}

export interface AttendanceRequestApproveRequest {
  reviewRemarks?: string | null;
}

export interface AttendanceRequestRejectRequest {
  reviewRemarks: string;
}

export type AttendanceRequestSearchRequest = Partial<APIFilter & {
  employeeId?: number | null;
  attendanceDate?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  status?: AttendanceRequestStatus | null;
}>
