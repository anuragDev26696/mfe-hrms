import { APIFilter } from './api.model';

export interface LeaveBalanceSearchRequest extends Partial<APIFilter> {
  employeeId?: number | null;
  leaveTypeId?: number | null;
  year?: number | null;
  page?: number;
  pageSize?: number;
}

export interface LeaveBalanceResponse {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeEmail: string;
  leaveTypeId: number;
  leaveTypeName: string;
  leaveTypeCode: string;
  year: number;
  allocatedDays: number;
  carriedForwardDays: number;
  usedDays: number;
  pendingDays: number;
  availableDays: number;
}

export interface LeaveCreditResponse {
  id: number;
  leaveBalanceId: number;
  leavePolicyId: number;
  year: number;
  month: number;
  creditedDays: number;
  creditedAt: string;
  remarks: string | null;
}