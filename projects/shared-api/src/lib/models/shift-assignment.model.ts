export interface EmployeeShiftAssignment {
  id: number;
  employeeId: number;
  employeeName: string;
  shiftId: number;
  shiftName: string;
  shiftCode: string;
  startTime: string;
  endTime: string;
  isOvernight: boolean;
  effectiveFrom: string;
  effectiveTo: string | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface EmployeeShiftAssignmentRequest {
  employeeId: number;
  shiftId: number;
  effectiveFrom: string;
  remarks?: string | null;
}

export interface ShiftRosterOption {
  fromDate: string;
  toDate: string;
  employeeId?: number | null;
  shiftId?: number | null;
}