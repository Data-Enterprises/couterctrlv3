// Interfaces
import type { TicketScope, TicketStoreOption } from "../../../../api/tickets";

/** Who is reading the queue, as `canSeeTicket` needs them. */
export interface TicketReader {
  canViewAll: boolean;
  scope: TicketScope | null;
  userid: number;
  /** Their assigned stores' ids. */
  storeIds: Set<number>;
}

export interface StoreCompanyGroup {
  company: number | null;
  company_name: string;
  stores: TicketStoreOption[];
}
