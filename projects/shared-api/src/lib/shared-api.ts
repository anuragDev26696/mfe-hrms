import { AttendanceRequestStatus, AttendanceSessionEndReason, AttendanceSource, AttendanceStatus } from "./models";

export function getStatusLabel(status: AttendanceRequestStatus): string {
  switch (status) {
    case AttendanceRequestStatus.Pending:
      return 'Pending';
    case AttendanceRequestStatus.Approved:
      return 'Approved';
    case AttendanceRequestStatus.Rejected:
      return 'Rejected';
    case AttendanceRequestStatus.Cancelled:
      return 'Cancelled';
    default:
      return 'Unknown';
  }
}

export function getEndReasonLabel(reason: AttendanceSessionEndReason | null): string {
  if (reason == null) {
    return 'Not specified';
  }

  const labels: Record<number, string> = {
    [AttendanceSessionEndReason.LunchBreak]: 'Lunch Break',
    [AttendanceSessionEndReason.TeaBreak]: 'Tea Break',
    [AttendanceSessionEndReason.PersonalBreak]: 'Personal Break',
    [AttendanceSessionEndReason.OfficialWork]: 'Official Work',
    [AttendanceSessionEndReason.EndOfDay]: 'End Of Day',
    [AttendanceSessionEndReason.Other]: 'Other',
  };

  return labels[reason] ?? 'Unknown';
}

export function getAttendanceSource(reason: AttendanceSource | null): string {
  if (reason == null) {
    return 'Unknown';
  }

  const labels: Record<AttendanceSource, string> = {
    [AttendanceSource.Admin]: 'Admin',
    [AttendanceSource.Employee]: 'Employee',
  };

  return labels[reason] ?? 'Unknown';
}

export function getAttendanceStatus(reason: AttendanceStatus | null): string {
  if (reason == null) {
    return 'Unknown';
  }

  const labels: Record<AttendanceStatus, string> = {
    [AttendanceStatus.Absent]: 'Absent',
    [AttendanceStatus.HalfDay]: 'Half Day',
    [AttendanceStatus.Holiday]: 'Holiday',
    [AttendanceStatus.OnLeave]: 'On Leave',
    [AttendanceStatus.Present]: 'Present',
    [AttendanceStatus.WeeklyOff]: 'Weekly Off',
  };

  return labels[reason] ?? 'Unknown';
}