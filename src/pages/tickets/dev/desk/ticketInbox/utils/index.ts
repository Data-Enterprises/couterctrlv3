// Interfaces
import type { TicketStatus } from "../../../../../../api/tickets";

/** Closed has its own folder in the rail, so it is not one of the statuses
 *  you narrow an open pile by. */
export const STATUSES: TicketStatus[] = ["open", "in_progress", "waiting"];

export const PRIORITIES = [
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
];
