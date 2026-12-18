// Utils
import { STATUS_CLASS, STATUS_LABEL, TAG_SIZE } from "../utils/ticketsUtils";

// Interfaces
import type { TicketStatus } from "../../../../api/tickets";

interface StatusTagProps {
  status: TicketStatus;
  size: "head" | "row";
  /** Placement only (a margin), never a colour. */
  className?: string;
}

/** A ticket's status as a coloured tag. */
const StatusTag = ({ status, size, className = "" }: StatusTagProps) => (
  <span className={`${TAG_SIZE[size]} ${STATUS_CLASS[status]} ${className}`}>
    {STATUS_LABEL[status]}
  </span>
);

export default StatusTag;
