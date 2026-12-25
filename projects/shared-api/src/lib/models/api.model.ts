export interface APIResponse<T> {
    data: T | null;
    message: string | string[];
    isSuccess: boolean;
    messageType: MessageType
}
enum MessageType {
    Success,
    Warning,
    Error
}

export type APIFilter = Partial<{
  keyword: string|null,
  pageSize: number,
  pageNumber: number,
  orderBy: string|null,
  orderDirection: string|null,
  isActive: boolean,
}>;