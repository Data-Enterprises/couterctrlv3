/** One of the rail's questions answered: the answer in bold and the line beneath it. */
export interface RailAnswer {
  answer: string;
  sub: string;
}

/** One of the group view's figure tiles. */
export interface ShareTile {
  label: string;
  value: string;
  sub?: string;
  title?: string;
}

/** The group view's sortable columns. */
export type ShareSortCol = "share" | "change" | "worth";
