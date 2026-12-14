// Hooks
import { useMemo } from "react";
import { useTicketsCtx } from "../../hooks";

// Redux
import {
  openNew,
  setSearch,
  setTab,
  toggleFolded,
} from "../../../../../features/dev/devTicketsSlice";

// Utils
import { matchesSearch } from "../../utils/ticketsUtils";
import { SCOPE_HEADING, SCOPE_TEXT } from "../../utils";
import { clientGroups, rowLine } from "../utils";

// Interfaces
import type { ClientView } from "../interfaces";

// Components
import ClientHeader from "./ClientHeader";
import ClientSearch from "./ClientSearch";
import ClientRow from "./ClientRow";
import TicketGroup from "../../components/TicketGroup";
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";

/** A client's tickets: Open | Closed, a search, and the tickets in folding groups. A search opens every group. */
const ClientList = () => {
  const ctx = useTicketsCtx();
  const view: ClientView = ctx.tab === "closed" ? "closed" : "open";
  const searching = ctx.search.trim() !== "";

  const counts = useMemo(
    () => ({
      open: ctx.tickets.filter((t) => t.status !== "closed").length,
      closed: ctx.tickets.filter((t) => t.status === "closed").length,
    }),
    [ctx.tickets],
  );
  const groups = useMemo(
    () =>
      clientGroups(
        ctx.tickets.filter((t) => matchesSearch(t, ctx.search)),
        view,
      ),
    [ctx.tickets, ctx.search, view],
  );

  return (
    <section className="cc-panel h-full w-[400px] flex-none shadow-lg xl:w-[460px] 2xl:w-[560px]">
      <ClientHeader
        heading={ctx.scope ? SCOPE_HEADING[ctx.scope] : "Your tickets"}
        scopeText={ctx.scope ? SCOPE_TEXT[ctx.scope] : SCOPE_TEXT.own}
        view={view}
        counts={counts}
        onView={(next) => ctx.dispatch(setTab(next === "closed" ? "closed" : "all"))}
      />
      <ClientSearch
        search={ctx.search}
        onSearch={(value) => ctx.dispatch(setSearch(value))}
        pending={Boolean(ctx.pending)}
        loading={ctx.loading}
        onRefresh={ctx.refresh}
        onNew={() => ctx.dispatch(openNew(true))}
      />

      {ctx.error && (
        <div className="cc-notice mx-4 mt-3 flex-none text-[12px]">{ctx.error}</div>
      )}

      <div className="cc-scroll">
        {groups.length === 0 && ctx.loading && (
          <SkeletonRows label="Reading your tickets" rows={8} cols={["60px"]} subline />
        )}
        {groups.length === 0 && !ctx.loading && (
          <p className="px-4 py-8 text-center text-[13px]">
            {searching
              ? "No ticket matches that search."
              : view === "open"
                ? "No open tickets."
                : "No closed tickets yet."}
          </p>
        )}
        {groups.map((g) => (
          <TicketGroup
            key={g.key}
            name={g.name}
            count={g.rows.length}
            open={searching || !ctx.folded.includes(g.key)}
            onToggle={() => ctx.dispatch(toggleFolded(g.key))}
          >
            {g.rows.map((t) => (
              <ClientRow
                key={t.id}
                ticket={t}
                line={rowLine(t, ctx.userid)}
                selected={t.id === ctx.selectedId}
                onSelect={ctx.open}
              />
            ))}
          </TicketGroup>
        ))}
      </div>
    </section>
  );
};

export default ClientList;
