// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { usePairCodes, useReport, useSideNames, useWeekLoad } from "../../hooks/report";

// Redux
import { setCompSide } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { chosenCodes, listName, plural } from "../../utils/lists";
import { bucketOf } from "../../utils/report";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";

// Components
import { ChevronDownIcon } from "@heroicons/react/16/solid";
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface ListPillProps {
  side: Side;
}

/** One list being compared, as a pill that opens every list made this session. Picking the other side's list swaps them. */
const ListPill = ({ side }: ListPillProps) => {
  const { dispatch, lists, pair, metric } = useItemCompsCtx();
  const [open, setOpen] = useState<boolean>(false);
  const codes = usePairCodes();
  const names = useSideNames();
  const { items } = useReport();
  const { held, total } = useWeekLoad();
  const gone = items.filter((i) => i.side === side && bucketOf(i, metric) === "lyOnly").length;

  return (
    <div
      className="relative min-w-0"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={`Change List ${side}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 max-w-full pl-1 pr-2 py-1 rounded-full border border-line_field bg-custom-white whitespace-nowrap"
      >
        <ListBadge side={side} />
        <span className="truncate text-[13px] font-bold text-content">{names[side]}</span>
        <span className="text-[11.5px] text-content">{plural(codes[side].size, "item")}</span>
        {held === total && gone > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-fill_muted text-[11px] font-medium text-content">{gone} not sold since LY</span>
        )}
        <ChevronDownIcon className="w-4 h-4 flex-shrink-0 text-content" />
      </button>
      {open && (
        <div className="cc-dropdown left-0 z-20 w-60 max-h-72 overflow-y-auto thin-scrollbar">
          {lists.map((l) => {
            const size = chosenCodes(l).size;
            return (
              <button
                key={l.id}
                type="button"
                disabled={!size}
                onClick={() => {
                  if (l.id !== pair[side]) dispatch(setCompSide({ side, id: l.id }));
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2 h-[34px] px-3 text-left text-[12px] text-content disabled:opacity-40 ${
                  l.id === pair[side] ? "bg-row_selected" : "hover:bg-fill_soft"
                }`}
              >
                <span className="flex-1 truncate font-medium">{listName(l)}</span>
                <span className="text-[11.5px]">{plural(size, "item")}</span>
                {l.id === pair.A && <ListBadge side="A" />}
                {l.id === pair.B && <ListBadge side="B" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ListPill;
