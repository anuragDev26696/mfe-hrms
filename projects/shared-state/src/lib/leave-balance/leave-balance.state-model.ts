import { LeaveBalanceResponse, LeaveBalanceSearchRequest, PagedData } from 'shared-api';

export interface LeaveBalanceStateModel {
  balances: PagedData<LeaveBalanceResponse> | null;
  filter: LeaveBalanceSearchRequest;
  isLoading: boolean;
  isGenerating: boolean;
  generatedCount: number | null;
  error: string | null;
}

export const leaveBalanceStateDefaults: LeaveBalanceStateModel = {
  balances: null,
  filter: { page: 1, pageSize: 10 },
  isLoading: false,
  isGenerating: false,
  generatedCount: null,
  error: null,
};