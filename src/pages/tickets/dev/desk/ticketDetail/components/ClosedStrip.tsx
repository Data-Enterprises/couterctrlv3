// Utils
import { stampText, resolutionLabel } from "../../../utils/ticketsUtils";

// Interfaces
import type { Ticket } from "../../../../../../api/tickets";

// Components
import { CheckCircleIcon } from "@heroicons/react/24/outline";

interface ClosedStripProps {
  ticket: Ticket;
}

/** The green strip on a closed ticket: when it closed and how it was resolved. Reopen is beside the status. */
const ClosedStrip = ({ ticket }: ClosedStripProps) => {
  return (
    <div className="flex-shrink-0 flex items-center gap-2.5 px-4 py-2.5 bg-brand_green_tint border-b border-line_hair">
      <CheckCircleIcon className="w-4 h-4 text-brand_green_darker flex-shrink-0" />
      <span className="text-[12.5px] font-semibold text-brand_green_darker">
        Closed{ticket.closed_at ? ` ${stampText(ticket.closed_at)}` : ""}
      </span>
      {resolutionLabel(ticket) && (
        <span className="text-[11.5px] text-brand_green_darker">
          · {resolutionLabel(ticket)}
        </span>
      )}
    </div>
  );
};

export default ClosedStrip;
