export enum LeaveCreditFrequency {
  Yearly = 1,
  Monthly = 2,
}

export enum LeaveCreditTiming {
  BeginningOfPeriod = 1,
  EndOfPeriod = 2,
}

export interface LeavePolicyCreateRequest {
  leaveTypeId: number;
  year: number;
  annualAllocation: number;
  creditFrequency: LeaveCreditFrequency;
  creditTiming: LeaveCreditTiming;
  allowCarryForward: boolean;
  maxCarryForwardDays: number;
}

export interface LeavePolicyUpdateRequest extends LeavePolicyCreateRequest {
  isActive: boolean;
}

export interface LeavePolicyResponse extends LeavePolicyUpdateRequest {
  id: number;
  leaveTypeName: string;
  createdAt: string;
  updatedAt: string | null;
}