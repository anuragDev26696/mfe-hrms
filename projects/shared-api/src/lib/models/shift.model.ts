import { APIFilter } from "./api.model";

export enum ShiftWorkingDay {
  None = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 4,
  Thursday = 8,
  Friday = 16,
  Saturday = 32,
  Sunday = 64,

  Weekdays = 31,
  Weekends = 96,
  All = 127,
}

export interface Shift {
  id: number;
  name: string;
  code: string;
  description: string | null;
  startTime: string;
  endTime: string;
  isOvernight: boolean;
  durationMinutes: number;
  breakDurationMinutes: number;
  workingMinutes: number;
  gracePeriodMinutes: number;
  workingDays: ShiftWorkingDay;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface ShiftCreateRequest {
  name: string;
  code: string;
  description?: string | null;
  startTime: string;
  endTime: string;
  isOvernight: boolean;
  breakDurationMinutes: number;
  gracePeriodMinutes: number;
  workingDays: ShiftWorkingDay;
}

export type ShiftUpdateRequest = ShiftCreateRequest;

export interface ShiftStatusUpdateRequest {
  isActive: boolean;
}

export type ShiftSearchRequest = Partial<APIFilter>