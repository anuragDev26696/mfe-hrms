export interface LeaveTypeCreateRequest {
  name: string;
  code: string;
  description: string | null;
  isPaid: boolean;
  genderEligibility: GenderEligibility;
}

export interface LeaveTypeUpdateRequest extends LeaveTypeCreateRequest {
  isActive: boolean;
}

export interface LeaveTypeResponse extends LeaveTypeUpdateRequest {
  id: number;
  createdAt: string;
  updatedAt: string | null;
}

export enum GenderEligibility {
  All = 1,
  Male = 2,
  Female = 3,
}