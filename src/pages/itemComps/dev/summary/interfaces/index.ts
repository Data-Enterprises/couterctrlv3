// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { Change, Readout } from "../../interfaces";

/** One of the three cards: a headline for each list, the lines under it, and one thing named for each. */
export interface CardFigures {
  hero: Record<Side, string>;
  heroSub: string;
  rows: { label: string; values: Record<Side, Change> }[];
  caption: string;
  tops: Record<Side, { name: string; value: string } | null>;
  /** What is said where a list has nothing to name. */
  none: string;
}

/** A line beside Movement's weeks: the item that moved most, or how many came or went. */
export interface MoveFact {
  label: string;
  /** The list of the item named. A count is for both. */
  side?: Side;
  name: string;
  /** Null when there were none. */
  change: Change | null;
  /** The figures behind it, for the tooltip. Left out when there were none. */
  readout?: Readout;
}
