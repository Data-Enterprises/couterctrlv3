// Utils
import { stampText } from "../../utils/ticketsUtils";
import { clientOutcome } from "../utils";

// Interfaces
import type { Ticket } from "../../../../../api/tickets";

// Components
import { CheckCircleIcon } from "@heroicons/react/24/outline";

interface ClosedBarProps {
  ticket: Ticket;
}

/** Where the reply box was, on a closed ticket: when it closed and how, in a client's words. */
const ClosedBar = ({ ticket }: ClosedBarProps) => {
  const outcome = clientOutcome(ticket);
  return (
    <div className="flex flex-none items-center gap-2.5 border-t border-line_hair bg-brand_green_tint px-4 py-3 text-brand_green_darker">
      <CheckCircleIcon className="h-4 w-4 flex-none" />
      <span className="text-[12.5px] font-semibold">
        Closed{ticket.closed_at ? ` ${stampText(ticket.closed_at)}` : ""}
        {outcome ? ` | ${outcome}` : ""}
      </span>
    </div>
  );
};

export default ClosedBar;
