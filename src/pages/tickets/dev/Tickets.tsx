// Hooks
import { useEffect } from "react";
import { usePolling, useTicketsCtx } from "./hooks";

// Components
import PageSkeleton from "../../../components-dev/skeleton/PageSkeleton";
import Desk from "./desk/Desk";
import Client from "./client/Client";

/**
 * Tickets: one page, two views, and the server picks which (`canViewAll` or
 * `scope`). Never derive it from a user level.
 */
const Tickets = () => {
  const ctx = useTicketsCtx();

  useEffect(() => {
    // Once, on open: the queue and the pickers. Reloading is explicit.
    ctx.load();
  }, []);

  // Every 30 seconds, a newer list is fetched and held; Refresh shows it as New.
  usePolling(ctx.pollList, 30000, ctx.answered);

  if (!ctx.answered) {
    if (ctx.error && !ctx.loading) {
      return (
        <div className="flex h-[calc(100vh-3rem)] items-center justify-center bg-bkg p-3">
          <div className="cc-panel items-center gap-3 p-8 text-center shadow-lg">
            <span className="text-[13px]">{ctx.error}</span>
            <button
              type="button"
              onClick={ctx.load}
              className="cc-btn-primary px-4 text-[13px]"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }
    return (
      <PageSkeleton label="Reading your tickets" listWidth="30%" listCols={["60px"]} />
    );
  }

  return ctx.isTech ? <Desk /> : <Client />;
};

export default Tickets;
