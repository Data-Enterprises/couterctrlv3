// Hooks
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { useDevApi } from "../../../../../../hooks/useDevApi";
import { useTicketsCtx } from "../../../hooks";

// API
import {
  getTicketStoreOptions,
  ticketFailed,
  type Ticket,
  type TicketStoreOption,
} from "../../../../../../api/tickets";

// Utils
import { cleanStoreOptions, groupByCompany, matchesStoreQuery, storesOf } from "../../../utils";
import { editorGroups, sameStores, scopeChange, scopeCount } from "../utils";

// Components
import Checkbox from "../../../../../../components-dev/Checkbox";
import TextFilter from "../../../../../../components-dev/filters/TextFilter";
import SkeletonRows from "../../../../../../components-dev/skeleton/SkeletonRows";

interface ScopeEditorProps {
  ticket: Ticket;
  /** The stores ticked so far. */
  draft: number[];
  setDraft: Dispatch<SetStateAction<number[] | null>>;
  /** The reader tried to leave with changes unsaved. */
  leaving: boolean;
  onDiscard: () => void;
  onKeep: () => void;
}

/** Edit scope, in the panel: every company down the left, its stores to tick on the right, and what saving would change. */
const ScopeEditor = ({ ticket, draft, setDraft, leaving, onDiscard, onKeep }: ScopeEditorProps) => {
  const ctx = useTicketsCtx();
  const { url, token } = useDevApi();
  const [options, setOptions] = useState<TicketStoreOption[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState<string>("");
  const [pick, setPick] = useState<number | null | undefined>(undefined);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    getTicketStoreOptions(url, token, ticket.id)
      .then((resp) => {
        if (!live) return;
        if (ticketFailed(resp.data)) {
          setLoadError("The stores for this ticket could not be read.");
          return;
        }
        setOptions(cleanStoreOptions(resp.data.stores ?? []));
      })
      .catch(() => {
        if (live) setLoadError("The stores for this ticket could not be read.");
      });
    return () => {
      live = false;
    };
  }, [ticket.id]);

  const all = useMemo(() => groupByCompany(options ?? []), [options]);
  const groups = useMemo(() => editorGroups(all, query, matchesStoreQuery), [all, query]);
  const current = storesOf(ticket).map((s) => s.storeid);
  const shown = groups.find((g) => g.company === pick) ?? groups[0];
  const { adding, removing } = scopeChange(current, draft);
  const companiesIn = all.filter((g) => g.stores.some((o) => draft.includes(o.storeid))).length;
  const allOn = Boolean(shown) && shown.stores.every((o) => draft.includes(o.storeid));

  const toggle = (id: number, on: boolean) =>
    setDraft((have) => (have ?? []).filter((x) => x !== id).concat(on ? [id] : []));
  const selectAll = () => {
    if (!shown) return;
    const ids = shown.stores.map((o) => o.storeid);
    setDraft((have) =>
      allOn ? (have ?? []).filter((x) => !ids.includes(x)) : [...new Set([...(have ?? []), ...ids])],
    );
  };
  const save = async () => {
    setSaveError(null);
    const why = await ctx.setStores(draft);
    if (why) setSaveError(why);
    else setDraft(null);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-none flex-col gap-2 border-b border-line_hair px-4 py-2.5">
        {leaving && (
          <div className="cc-notice flex items-center gap-2 text-[12px] font-semibold">
            <span className="flex-1">You have unsaved scope changes.</span>
            <button type="button" onClick={onDiscard} className="cc-btn-outline py-0.5 text-[12px]">
              Discard
            </button>
            <button type="button" onClick={onKeep} className="cc-btn-primary py-0.5 text-[12px]">
              Keep editing
            </button>
          </div>
        )}
        <TextFilter
          value={query}
          onChange={setQuery}
          placeholder="Search companies or stores, e.g. 069 or Elizabethtown"
        />
      </div>

      {loadError ? (
        <p className="cc-notice m-4 text-[12px]">{loadError}</p>
      ) : options === null ? (
        <SkeletonRows label="Reading the stores" rows={6} cols={["40px"]} />
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-[220px_minmax(0,1fr)]">
          <div className="min-h-0 overflow-y-auto border-r border-line_hair thin-scrollbar">
            {groups.map((g) => {
              const n = g.stores.filter((o) => draft.includes(o.storeid)).length;
              return (
                <button
                  key={String(g.company)}
                  type="button"
                  onClick={() => setPick(g.company)}
                  aria-current={g === shown}
                  className={`flex w-full items-center gap-2 border-b border-line_hair px-3 py-2 text-left transition-colors ${
                    g === shown ? "cc-row-selected" : "hover:bg-fill_soft"
                  }`}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[12.5px] font-semibold">
                      {g.company_name || "No company"}
                    </span>
                    <span className="text-[11px]">
                      {g.stores.length} {g.stores.length === 1 ? "store" : "stores"}
                    </span>
                  </span>
                  {n > 0 && (
                    <span className="flex-none rounded bg-brand_navy px-1.5 text-[10.5px] font-bold tabular-nums text-custom-white">
                      {n} in
                    </span>
                  )}
                </button>
              );
            })}
            {groups.length === 0 && (
              <p className="p-3 text-[12px]">No stores match that search.</p>
            )}
          </div>
          <div className="flex min-h-0 flex-col">
            {shown && (
              <div className="flex flex-none items-center gap-2.5 border-b border-line_hair px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold">
                  {shown.company_name || "No company"} |{" "}
                  {shown.stores.filter((o) => draft.includes(o.storeid)).length} of {shown.stores.length} stores in
                </span>
                <button type="button" onClick={selectAll} className="cc-btn-outline py-0.5 text-[12px]">
                  {allOn ? "Clear all" : "Select all"}
                </button>
              </div>
            )}
            <div className="cc-scroll">
              {shown?.stores.map((o) => {
                const was = current.includes(o.storeid);
                const on = draft.includes(o.storeid);
                return (
                  <div
                    key={o.storeid}
                    className={`flex items-center gap-2.5 border-b border-line_hair px-3 py-1.5 ${on ? "bg-brand_paper" : ""}`}
                  >
                    <Checkbox
                      checked={on}
                      onChange={(next) => toggle(o.storeid, next)}
                      className="min-w-0 flex-1"
                      label={
                        <span className="truncate text-[12.5px] text-content">
                          {o.store_name || `Store ${o.store_number}`}
                          {o.deactivated && " (closed)"}
                        </span>
                      }
                    />
                    {was && !on && (
                      <span className="flex-none rounded border border-brand_danger_line bg-brand_danger_bg px-1.5 text-[10.5px] font-bold text-brand_danger">
                        Removing
                      </span>
                    )}
                    {!was && on && (
                      <span className="flex-none rounded bg-brand_navy px-1.5 text-[10.5px] font-bold text-custom-white">
                        Adding
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-none items-center gap-2 border-t border-line_hair bg-brand_paper px-4 py-2.5">
        <span className="min-w-0 flex-1 text-[12.5px]">
          <span className="font-semibold tabular-nums">{scopeCount(companiesIn, draft.length)}</span>
          {draft.length > 0 && " will be on this ticket"}
          {(adding.length > 0 || removing.length > 0) && (
            <span className="font-semibold">
              {" | "}
              {[adding.length ? `${adding.length} adding` : "", removing.length ? `${removing.length} removing` : ""]
                .filter(Boolean)
                .join(", ")}
            </span>
          )}
        </span>
        {saveError && (
          <span role="alert" className="text-[11.5px] text-brand_danger">
            {saveError}
          </span>
        )}
        <button type="button" onClick={() => setDraft(null)} className="cc-btn-outline text-[12.5px]">
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={sameStores(current, draft) || ctx.working || options === null}
          className="cc-btn-primary text-[12.5px] disabled:cursor-not-allowed"
        >
          {ctx.working ? "Saving..." : "Save scope"}
        </button>
      </div>
    </div>
  );
};

export default ScopeEditor;
