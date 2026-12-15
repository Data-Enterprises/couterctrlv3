// Hooks
import { useMemo, useState } from "react";
import { useTicketsCtx } from "../../hooks";

// Redux
import {
  clearFilters,
  setDeskSection,
  setDeskView,
  setFilters,
  setOpenGroups,
  setSearch,
  type DeskSection,
} from "../../../../../features/dev/devTicketsSlice";

// Utils
import { openGroupKeys, storesOnTickets, toggleGroup } from "../../utils";
import { priorityCounts, statusCounts } from "../../utils/ticketsUtils";
import {
  ageText,
  ageTone,
  deskGroups,
  inView,
  rowScope,
  savedViews,
  sinceOf,
} from "./utils";

// Components
import SelectFilter from "../../../../../components-dev/filters/SelectFilter";
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";
import TicketGroup from "../../components/TicketGroup";
import InboxFilters from "../ticketInbox/components/InboxFilters";
import DeskHeader from "./components/DeskHeader";
import SavedViews from "./components/SavedViews";
import QueueSearch from "./components/QueueSearch";
import QueueRow from "./components/QueueRow";

interface DeskQueueProps {
  /** The roster, until it is a part of the page. */
  onTechs: () => void;
}

/** The desk's list: Queue | Closed, saved views, a search with its filters, and the tickets in folding groups. It opens on the first group only; a search opens every group with a match. */
const DeskQueue = ({ onTechs }: DeskQueueProps) => {
  const ctx = useTicketsCtx();
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);
  const closed = ctx.deskSection === "closed";
  const searching = ctx.search.trim() !== "";
  const narrowed =
    ctx.filters.status.length > 0 ||
    ctx.filters.priority.length > 0 ||
    ctx.filters.stores.length > 0;

  const views = useMemo(
    () => savedViews(ctx.tickets, ctx.userid),
    [ctx.tickets, ctx.userid],
  );
  const view = closed ? "all" : ctx.deskView;
  const list = useMemo(
    () => ctx.rows.filter((t) => inView(t, view)),
    [ctx.rows, view],
  );
  const groups = useMemo(
    () => deskGroups(list, ctx.lastWord, ctx.deskSection),
    [list, ctx.lastWord, ctx.deskSection],
  );
  const byStatus = useMemo(() => statusCounts(ctx.tickets), [ctx.tickets]);
  const byPriority = useMemo(() => priorityCounts(ctx.tickets), [ctx.tickets]);
  const storeOptions = useMemo(() => storesOnTickets(ctx.tickets), [ctx.tickets]);

  const openKeys = openGroupKeys(groups, ctx.openGroups);
  const current = views.find((v) => v.key === view) ?? views[0];
  const now = Date.now();

  const onSection = (section: DeskSection) => {
    if (section === "techs") onTechs();
    else ctx.dispatch(setDeskSection(section));
  };

  return (
    <section className="cc-panel h-full w-[400px] flex-none shadow-lg xl:w-[440px] 2xl:w-[640px]">
      <DeskHeader
        section={ctx.deskSection}
        onSection={onSection}
        pending={Boolean(ctx.pending)}
        onRefresh={ctx.refresh}
      />
      <div className="flex min-h-0 flex-1">
        {!closed && (
          <SavedViews
            views={views}
            view={view}
            onView={(next) => ctx.dispatch(setDeskView(next))}
          />
        )}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex flex-none items-center gap-2 border-b border-line_hair px-3 py-2">
            {closed ? (
              <span className="flex-1 text-[13px] font-semibold">Closed</span>
            ) : (
              <>
                <span className="hidden flex-1 text-[13px] font-semibold 2xl:inline">
                  {current.label}
                </span>
                <SelectFilter
                  plain
                  options={views.map((v) => ({ value: v.key, label: `${v.label} (${v.count})` }))}
                  value={view}
                  onChange={(next) => ctx.dispatch(setDeskView(next || "all"))}
                  className="flex-1 2xl:hidden"
                />
              </>
            )}
            <span className="flex-none text-[12px] tabular-nums">{list.length}</span>
          </div>
          <QueueSearch
            search={ctx.search}
            onSearch={(value) => ctx.dispatch(setSearch(value))}
            placeholder={closed ? "Search closed tickets" : "Ticket #, title, company or store"}
            filtersOpen={filtersOpen}
            onFilters={() => setFiltersOpen((v) => !v)}
            narrowed={narrowed}
          />
          {filtersOpen && (
            <div className="flex flex-none flex-col gap-2 border-b border-line_hair p-2.5">
              <InboxFilters
                filters={ctx.filters}
                onFilters={(next) => ctx.dispatch(setFilters(next))}
                onClearFilters={() => ctx.dispatch(clearFilters())}
                statusCounts={byStatus}
                priorityCounts={byPriority}
                storeOptions={storeOptions}
                narrowed={narrowed}
              />
            </div>
          )}
          {ctx.error && (
            <div className="cc-notice mx-2.5 mt-2.5 flex-none text-[12px]">{ctx.error}</div>
          )}

          <div className="cc-scroll">
            {groups.length === 0 && ctx.loading && (
              <SkeletonRows label="Reading the queue" rows={8} cols={["40px"]} subline />
            )}
            {groups.length === 0 && !ctx.loading && (
              <p className="p-4 text-center text-[12px]">
                {searching
                  ? closed
                    ? "No closed ticket matches that search."
                    : "No open ticket matches that search."
                  : "Nothing in this view."}
              </p>
            )}
            {groups.map((g) => (
              <TicketGroup
                key={g.key}
                name={g.name}
                count={g.rows.length}
                open={searching || openKeys.includes(g.key)}
                onToggle={() => ctx.dispatch(setOpenGroups(toggleGroup(openKeys, g.key)))}
              >
                {g.rows.map((t) => {
                  const since = closed ? (t.closed_at ?? t.updated_at) : sinceOf(t, g.key, ctx.lastWord);
                  return (
                    <QueueRow
                      key={t.id}
                      ticket={t}
                      scope={rowScope(t, !view.startsWith("co:"))}
                      age={ageText(since, now)}
                      tone={ageTone(since, g.key, now)}
                      selected={t.id === ctx.selectedId}
                      onSelect={ctx.open}
                    />
                  );
                })}
              </TicketGroup>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DeskQueue;
