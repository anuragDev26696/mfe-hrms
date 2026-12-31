import { ShiftRosterOption } from 'shared-api';

export namespace ShiftRosterActions {
  export class Search {
    static readonly type = '[Shift Roster] Search';
    constructor(public payload: ShiftRosterOption) {}
  }

  export class Clear {
    static readonly type = '[Shift Roster] Clear';
  }
}