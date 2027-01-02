
export enum HolidayType {
  National = 1,
  Religious = 2,
  Festival = 3,
  Company = 4,
  Other = 5,
}

export enum HalfDayType {
  FirstHalf = 1,
  SecondHalf = 2,
}

export interface HolidayReligionResponse {
  id: number;
  name: string;
}

export interface HolidayRequest {
  name: string;
  date: string;
  description: string | null;
  holidayType: HolidayType;
  isOptional: boolean;
  isHalfDay: boolean;
  halfDayType: HalfDayType | null;
  religionIds: number[];
  isActive: boolean;
}

export interface HolidayResponse extends HolidayRequest {
  id: number;
  religions: HolidayReligionResponse[];
  createdAt: string;
  updatedAt: string | null;
}