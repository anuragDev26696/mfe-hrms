export interface LeaveCreditStateModel {
  isProcessing: boolean;
  processedCount: number | null;
  error: string | null;
}

export const leaveCreditDefaults: LeaveCreditStateModel = {
  isProcessing: false,
  processedCount: null,
  error: null,
};