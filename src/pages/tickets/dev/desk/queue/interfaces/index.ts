// Interfaces
import type { Ticket } from "../../../../../../api/tickets";

/** A folding group in the desk's list. */
export interface DeskGroup {
  key: string;
  name: string;
  rows: Ticket[];
}

/** A saved view in the rail, with how many open tickets it holds. */
export interface SavedView {
  key: string;
  label: string;
  count: number;
  /** Starts a run of views under a heading ("Companies"). */
  caption?: string;
}

/** How loud a row's age is: only Needs response turns watch, then critical. */
export type AgeTone = "crit" | "watch" | "none";
