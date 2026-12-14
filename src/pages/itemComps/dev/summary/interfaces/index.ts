// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { Change, Moved, Readout } from "../../interfaces";

/** One list on a card: its figure against the weeks before, a second figure under it, and one thing named. */
export interface CardBlock {
  value: string;
  change?: Moved;
  /** What it was in the weeks before. Left out where there is nothing to compare with. */
  was?: string;
  /** Left out when the list has none. */
  second?: { value: string; change?: Moved };
  /** "loading" holds its line until it is in. */
  top: { name: string; value: string } | "loading" | null;
  /** Said in place of `top`. */
  none: string;
}

/** One of the three cards: each list's figures, and what its lines and the thing named are called. */
export interface CardFigures {
  labels: { second: string; moved: string; top: string };
  sides: Record<Side, CardBlock>;
}

/** A figure on a card's line: a bar while it loads, a dash where there is none. */
export type LineCell = Change | "loading" | null;

/** A line of a card: what it is, then each list's figure. */
export interface CardLine {
  label: string;
  cells: Record<Side, LineCell>;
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
