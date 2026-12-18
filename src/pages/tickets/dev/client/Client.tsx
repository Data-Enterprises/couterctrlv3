// Hooks
import { useTicketsCtx } from "../hooks";

// Components
import ClientList from "./components/ClientList";
import ClientTicket from "./components/ClientTicket";
import ClientNewTicket from "./components/ClientNewTicket";
import AboutTicket from "./components/AboutTicket";

/** Tickets for someone off the desk: their list, then the open ticket and where it stands, or a new ticket. */
const Client = () => {
  const ctx = useTicketsCtx();
  const about =
    ctx.newAbout === null
      ? null
      : (ctx.tickets.find((t) => t.id === ctx.newAbout) ?? null);
  return (
    <div className="flex h-[calc(100vh-3rem)] gap-3 bg-bkg p-3">
      <ClientList />
      {ctx.newOpen ? (
        // A follow-up and a plain new ticket are different forms: each starts fresh.
        <ClientNewTicket key={ctx.newAbout ?? "new"} about={about} />
      ) : (
        <ClientTicket />
      )}
      {ctx.detail && !ctx.newOpen && <AboutTicket ticket={ctx.detail} />}
    </div>
  );
};

export default Client;
