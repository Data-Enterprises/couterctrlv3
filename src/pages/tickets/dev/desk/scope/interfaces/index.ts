// Interfaces
import type { TicketStore } from "../../../../../../api/tickets";

/** A ticket's stores under one company, for the Scope table. */
export interface ScopeCompany {
  name: string;
  stores: TicketStore[];
}
