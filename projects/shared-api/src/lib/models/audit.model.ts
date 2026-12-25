export interface AuditLog
{
    Id: number;
    userId: number;
    userName: string;
    action: string;
    entityName: string;
    entityId: number;
    oldValues: string|null;
    newValues: string;
    createdAt: string;
}