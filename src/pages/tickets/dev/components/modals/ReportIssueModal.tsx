// Hooks
import { useEffect, useState } from "react";
import { useAppDispatch } from "../../../../../hooks";
import { useTicketsCtx } from "../../hooks";

// Redux
import { closeReportIssue } from "../../../../../features/appSlice";

// Components
import NewTicketModal from "../newTicket/NewTicketModal";

/**
 * Filing a ticket without leaving the page. Mounted once in `App`, because
 * the title bar that asks for it is prod-tree and cannot reach a dev page.
 * The form reads whether this is the desk once, as it opens, so it waits for
 * the queue to say so when the Tickets page has not loaded it yet.
 */
const ReportIssueModal = () => {
  const dispatch = useAppDispatch();
  const ctx = useTicketsCtx();
  const from = ctx.reportIssue;
  const [asked, setAsked] = useState<boolean>(false);

  useEffect(() => {
    if (!ctx.lookups) ctx.loadLookups();
  }, [ctx.lookups]);

  // No response has said who this is yet: ask the queue, which says.
  useEffect(() => {
    if (!from) {
      setAsked(false);
      return;
    }
    if (ctx.scope !== null) return;
    // The Tickets page may be asking already: wait on that answer instead.
    if (!ctx.loading) ctx.load();
    setAsked(true);
  }, [from]);

  if (!from) return null;
  // A failed ask opens the form anyway, as a client's.
  if (ctx.scope === null && (!asked || ctx.loading)) return null;

  return (
    <NewTicketModal from={from} onClose={() => dispatch(closeReportIssue())} />
  );
};

export default ReportIssueModal;
