// Interfaces
import type { EvohView } from "../interfaces";

/** The EVOH grid with nothing narrowing it. On its own so the slice can start
 *  from it without loading the tab's maths. */
export const EMPTY_EVOH_VIEW: EvohView = {
  upc: "",
  name: "",
  depts: [],
  pick: "all",
};
