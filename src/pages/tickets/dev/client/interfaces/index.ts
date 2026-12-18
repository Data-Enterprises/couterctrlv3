// Interfaces
import type { Ticket } from "../../../../../api/tickets";

/** The client list's two views: the segment in its header. */
export type ClientView = "open" | "closed";

/** One group in the client list, already holding its rows. */
export interface ClientGroup {
  key: string;
  name: string;
  rows: Ticket[];
}

/** One step down "Where it stands". */
export interface ClientStep {
  key: string;
  name: string;
  sub: string;
  done: boolean;
}
