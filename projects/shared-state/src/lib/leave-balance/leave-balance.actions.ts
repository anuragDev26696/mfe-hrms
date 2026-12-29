import { LeaveBalanceSearchRequest } from 'shared-api';

export namespace LeaveBalanceActions {
  export class Search {
    static readonly type = '[Leave Balance] Search';
    constructor(public request: LeaveBalanceSearchRequest) {}
  }

  export class GenerateAnnualBalances {
    static readonly type = '[Leave Balance] Generate Annual Balances';
    constructor(public year: number) {}
  }
}