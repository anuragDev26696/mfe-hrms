import { APIFilter } from './api.model';

export enum LeaveRequestStatus {
  Pending = 1,
  Approved = 2,
  Rejected = 3,
  Cancelled = 4,
}

export enum HalfDayPeriod {
  FirstHalf = 1,
  SecondHalf = 2,
}

export enum LeaveApprovalAction {
  Submitted = 1,
  Approved = 2,
  Rejected = 3,
  Cancelled = 4,
}

export interface LeaveRequestCreate {
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  isHalfDay: boolean;
  halfDayPeriod: HalfDayPeriod | null;
  reason: string;
}

export type LeaveFilter = Partial<APIFilter & {
  employeeId: number | null;
  leaveTypeId: number | null;
  status: LeaveRequestStatus | null;
  startDate: string | null;
  endDate: string | null;
}>

export interface LeaveApprovalHistory {
  id: number;
  actionBy: number;
  actionByName: string;
  action: LeaveApprovalAction;
  remarks: string | null;
  createdAt: string;
}

export interface LeaveRequestResponse extends LeaveRequestCreate {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeEmail: string;
  leaveTypeName: string;
  leaveTypeCode: string;
  totalDays: number;
  status: LeaveRequestStatus;
  appliedAt: string;
  updatedAt: string | null;
  approvalHistory: LeaveApprovalHistory[];
}

export interface LeaveApproveRequest {
  remarks: string | null;
}

export interface LeaveRejectRequest {
  remarks: string;
}
