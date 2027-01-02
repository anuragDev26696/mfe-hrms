import { APIFilter } from "./api.model";

export enum AttendanceStatus {
  Present = 1,
  Absent = 2,
  HalfDay = 3,
  OnLeave = 4,
  Holiday = 5,
  WeeklyOff = 6,
}

export enum AttendanceSource {
  Employee = 1,
  Admin = 2,
}

export enum AttendanceSessionEndReason {
  LunchBreak = 1,
  TeaBreak = 2,
  PersonalBreak = 3,
  OfficialWork = 4,
  EndOfDay = 5,
  Other = 6,
}

export interface AttendanceSession {
  id: number;
  sessionNumber: number;
  checkInAt: string;
  checkOutAt: string | null;
  endReason: AttendanceSessionEndReason | null;
  source: AttendanceSource;
  remarks: string | null;
  attendanceRequestId?: number | null
}

export interface Attendance {
  id: number;
  employeeId: number;
  employeeName: string;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks: string | null;
  firstCheckInAt: string | null;
  lastCheckOutAt: string | null;
  workedMinutes: number;
  breakMinutes: number;
  isCurrentlyCheckedIn: boolean;
  sessions: AttendanceSession[];
  createdAt: string;
  updatedAt: string | null;
}

export interface AttendanceCheckInRequest {
  remarks?: string | null;
}

export interface AttendanceCheckOutRequest {
  endReason?: AttendanceSessionEndReason | null;
  remarks?: string | null;
}

export interface AttendanceManualSessionRequest {
  checkInAt: string;
  checkOutAt: string;
  endReason?: AttendanceSessionEndReason | null;
  remarks?: string | null;
}

export interface AttendanceManualMarkRequest {
  employeeId: number;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks?: string | null;
  sessions: AttendanceManualSessionRequest[];
}

export type AttendanceSearchRequest = Partial<APIFilter & {
  employeeId: number | null;
  attendanceDate: string | null;
  fromDate: string | null;
  toDate: string | null;
  status: AttendanceStatus | null;
}>

export interface AttendanceDashboard {
  date: string;
  totalEmployees: number;
  present: number;
  absent: number;
  late: number;
  halfDay: number;
  onLeave: number;
  holiday: number;
  weeklyOff: number;
  currentlyCheckedIn: number;
}

export type AttendanceReportSearchRequest = Partial<APIFilter & {
  fromDate: string | null;
  toDate: string | null;
  employeeId: number | null;
  departmentId: number | null;
  status: AttendanceStatus | null;
  isLate: boolean | null;
}>

export interface AttendanceReportItem {
  attendanceId: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string | null;
  departmentName: string | null;
  shiftName: string | null;
  attendanceDate: string;
  status: AttendanceStatus;
  firstCheckInAt: string | null;
  lastCheckOutAt: string | null;
  workedMinutes: number;
  breakMinutes: number;
  isLate: boolean;
  lateMinutes: number;
  isCurrentlyCheckedIn: boolean;
}

export interface AttendanceMonthlySummarySearchRequest {
  year: number;
  month: number;
  employeeId?: number | null;
}

export interface AttendanceMonthlySummary {
  employeeId: number;
  employeeName: string;
  employeeCode: string | null;
  year: number;
  month: number;
  workingDays: number;
  presentDays: number;
  absentDays: number;
  onLeaveDays: number;
  holidays: number;
  weeklyOffs: number;
  lateDays: number;
  totalWorkedMinutes: number;
  averageWorkedMinutes: number;
}
