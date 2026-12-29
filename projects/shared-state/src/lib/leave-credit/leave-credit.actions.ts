export namespace LeaveCreditActions {
  export class ProcessYearlyCredits {
    static readonly type = '[Leave Credit] Process Yearly Credits';
    constructor(public year: number) {}
  }

  export class ProcessMonthlyCredits {
    static readonly type = '[Leave Credit] Process Monthly Credits';
    constructor(
      public year: number,
      public month: number,
    ) {}
  }

  export class ClearResult {
    static readonly type = '[Leave Credit] Clear Result';
  }
}