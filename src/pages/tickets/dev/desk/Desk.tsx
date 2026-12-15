// Hooks
import { useTicketsCtx } from "../hooks";
import { useLastWord } from "./queue/hooks";

// Components
import DeskQueue from "./queue/DeskQueue";
import DeskTechs from "./techs/DeskTechs";
import TicketDetail from "./ticketDetail/TicketDetail";
import TicketSidebar from "./components/TicketSidebar";
import CloseTicketModal from "./closeTicket/CloseTicketModal";

/** Tickets for the desk (ticket techs and programmers): the queue, the open ticket and who sent it, or the techs. */
const Desk = () => {
  const ctx = useTicketsCtx();
  useLastWord();

  return (
    <div className="flex h-[calc(100vh-3rem)] gap-3 bg-bkg p-3">
      {ctx.deskSection === "techs" ? (
        <DeskTechs />
      ) : (
        <>
          <DeskQueue />

          <div className="flex min-w-0 flex-1 flex-col">
            {/* A fresh panel per ticket: its tab, scope edit and reply draft start over. */}
            <TicketDetail key={ctx.selectedId ?? 0} />
          </div>

          {ctx.detail && (
            <div className="hidden xl:flex">
              <TicketSidebar ticket={ctx.detail} tickets={ctx.tickets} onSelect={ctx.open} />
            </div>
          )}
        </>
      )}
      {ctx.closingOpen && <CloseTicketModal />}
    </div>
  );
};

export default Desk;
