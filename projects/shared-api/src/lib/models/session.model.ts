import { APIFilter } from "./api.model";

export interface PagedData<T> {
    items: Array<T>;
    pageNumber: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
}

export interface ActiveSession {
    id: string;
    deviceName: string | null;
    userAgent: string | null;
    ipAddress: string | null;
    createdAt: string;
    lastUsedAt: string | null;
    expiresAt: string;
    isCurrentSession: boolean;
    userId: number;
    email: string;
    userName: string;
    status: string;
}

export type SessionSearchDto = Partial<APIFilter & {
    userId: number,
    status: string,
}>