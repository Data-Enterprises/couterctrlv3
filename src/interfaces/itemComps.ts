/** How many weeks the report covers. The weeks before it and last year's cover the same number. */
export type CompWeeks = 4 | 6;

/** The store or group and the week ending the page was last searched on. */
export interface CompSearch {
  group: boolean;
  /** The group's id, or the storeid. */
  id: number;
  name: string;
  /** yyyy-mm-dd: the last day of the last week. */
  weekEnding: string;
}
