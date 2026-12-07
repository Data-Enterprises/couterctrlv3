// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { usePairCodes, useSideNames } from "../../hooks/report";

// Redux
import { setCompSide } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { chosenCodes, listName, plural } from "../../utils/lists";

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
  const { dispatch, lists, pair } = useItemCompsCtx();
  const [open, setOpen] = useState<boolean>(false);
  const codes = usePairCodes();
  const names = useSideNames();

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
        className="flex items-center gap-2 max-w-full h-[30px] pl-1.5 pr-2 rounded-full border border-brand_line_2 hover:border-brand_slate bg-custom-white whitespace-nowrap"
      >
        <ListBadge side={side} />
        <span className="truncate text-[13px] font-semibold text-content">{names[side]}</span>
        <span className="text-[12px] text-content">{plural(codes[side].size, "item")}</span>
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
