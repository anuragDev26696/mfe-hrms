import { APIFilter } from "./api.model";

export enum ShiftChangeRequestStatus {
  Pending = 1,
  Approved = 2,
  Rejected = 3,
  Cancelled = 4,
}

export interface ShiftChangeRequest {
  id: number;
  employeeId: number;
  employeeName: string;
  requestedShiftId: number;
  requestedShiftName: string;
  requestedShiftCode: string;
  startTime: string;
  endTime: string;
  isOvernight: boolean;
  effectiveFrom: string;
  reason: string;
  status: ShiftChangeRequestStatus;
  createdAt: string;
  reviewedAt: string | null;
  reviewedBy: number | null;
  reviewRemarks: string | null;
  cancelledAt: string | null;
}

export interface ShiftChangeRequestCreateRequest {
  requestedShiftId: number;
  effectiveFrom: string;
  reason: string;
}

export interface ShiftChangeRequestReviewRequest {
  reviewRemarks?: string | null;
}

export type ShiftChangeRequestSearchRequest = Partial<APIFilter & {
  employeeId?: number | null;
  requestedShiftId?: number | null;
  status?: ShiftChangeRequestStatus | null;
  fromDate?: string | null;
  toDate?: string | null;
}>