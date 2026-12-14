// Hooks
import { useTicketsCtx } from "../hooks";

// Components
import ClientList from "./components/ClientList";
import ClientTicket from "./components/ClientTicket";
import AboutTicket from "./components/AboutTicket";
import NewTicketModal from "../components/newTicket/NewTicketModal";

/** Tickets for someone off the desk: their list, the open ticket, and where it stands. */
const Client = () => {
  const ctx = useTicketsCtx();
  return (
    <div className="flex h-[calc(100vh-3rem)] gap-3 bg-bkg p-3">
      <ClientList />
      <ClientTicket />
      {ctx.detail && <AboutTicket ticket={ctx.detail} />}
      {ctx.newOpen && <NewTicketModal />}
    </div>
  );
};

export default Client;
