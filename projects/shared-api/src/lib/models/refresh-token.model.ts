import { User } from "./user.model";

export interface RefreshToken {
    id: number;
    userId: number;
    tokenHash: string;
    expiresAt: string;
    revokedAt: string|null;
    createdAt: string;
    user: User;
    deviceName: string;
    userAgent: string | null;
    ipAddress: string | null;
    lastUsedAt: string | null;
    sessionId: string;
}