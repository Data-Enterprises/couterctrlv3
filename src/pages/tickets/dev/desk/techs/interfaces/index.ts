// Interfaces
import type { TicketTech } from "../../../../../../api/tickets";

/** A tech code that needs a word: `blocks` when Save cannot go ahead. */
export interface CodeProblem {
  text: string;
  blocks: boolean;
}

/** The roster's Active and Inactive groups. */
export interface TechGroup {
  name: string;
  techs: TicketTech[];
}

/** What a Save sends: only what changed. */
export interface TechChanges {
  display_name?: string;
  tech_code?: string;
  is_active?: boolean;
}

/** What the sheet is doing. Three states rather than booleans, because they
 *  are mutually exclusive and a pair of flags lets them overlap. */
export type Mode =
  | { kind: "list" }
  | { kind: "adding" }
  | { kind: "standing-down"; tech: TicketTech };
