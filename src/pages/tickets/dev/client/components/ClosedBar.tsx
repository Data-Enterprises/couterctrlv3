// Utils
import { stampText } from "../../utils/ticketsUtils";
import { clientOutcome } from "../utils";

// Interfaces
import type { Ticket } from "../../../../../api/tickets";

// Components
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { PlusIcon } from "@heroicons/react/20/solid";

interface ClosedBarProps {
  ticket: Ticket;
  onFollowUp: () => void;
}

/** Where the reply box was, on a closed ticket: when it closed and how, in a client's words, and New ticket about this. */
const ClosedBar = ({ ticket, onFollowUp }: ClosedBarProps) => {
  const outcome = clientOutcome(ticket);
  return (
    <div className="flex flex-none items-center gap-2.5 border-t border-line_hair bg-brand_green_tint px-4 py-3 text-brand_green_darker">
      <CheckCircleIcon className="h-4 w-4 flex-none" />
      <span className="flex-1 text-[12.5px] font-semibold">
        Closed{ticket.closed_at ? ` ${stampText(ticket.closed_at)}` : ""}
        {outcome ? ` | ${outcome}` : ""}
      </span>
      <button
        type="button"
        onClick={onFollowUp}
        className="cc-btn-primary flex flex-shrink-0 items-center gap-1 text-[12px]"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        New ticket about this
      </button>
    </div>
  );
};

export default ClosedBar;
