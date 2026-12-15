// Hooks
import { useState } from "react";
import { useTicketsCtx } from "../hooks";
import { useLastWord } from "./queue/hooks";

// Components
import DeskQueue from "./queue/DeskQueue";
import TicketDetail from "./ticketDetail/TicketDetail";
import TicketSidebar from "./components/TicketSidebar";
import CloseTicketModal from "./closeTicket/CloseTicketModal";
import TechsModal from "./techs/TechsModal";

/** Tickets for the desk (ticket techs and programmers): the queue, the open ticket and who sent it. */
const Desk = () => {
  const ctx = useTicketsCtx();
  // Local because nothing else on the page needs to know it is up.
  const [techsOpen, setTechsOpen] = useState<boolean>(false);
  useLastWord();

  return (
    <div className="flex h-[calc(100vh-3rem)] gap-3 bg-bkg p-3">
      {/* The roster is the desk's own business; changing it needs canManageTechs. */}
      <DeskQueue onTechs={() => setTechsOpen(true)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* A fresh panel per ticket: its tab, scope edit and reply draft start over. */}
        <TicketDetail key={ctx.selectedId ?? 0} />
      </div>

      {ctx.detail && (
        <div className="hidden xl:flex">
          <TicketSidebar
            ticket={ctx.detail}
            tickets={ctx.tickets}
            onSelect={ctx.open}
          />
        </div>
      )}

      {techsOpen && (
        <TechsModal
          canManageTechs={ctx.canManageTechs}
          onClose={() => setTechsOpen(false)}
          /* The assignee picker is a list of active techs, so it is wrong
             the moment the roster changes. */
          onChanged={ctx.loadAssignees}
        />
      )}
      {ctx.closingOpen && <CloseTicketModal />}
    </div>
  );
};

export default Desk;
