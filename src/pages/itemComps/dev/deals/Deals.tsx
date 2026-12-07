// Hooks
import { useMemo, useState } from "react";
import { useItemCompsCtx } from "../hooks";
import { usePairCodes, usePeriods, useSideNames } from "../hooks/report";

// Redux
import { setCompDealItem } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { SIDES } from "../utils";
import { dealItems } from "./utils";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";

// Components
import DealDetail from "./components/DealDetail";
import DealItemRow from "./components/DealItemRow";

/** What each price did: the items on the left, and every price the open one sold at on the right. */
const Deals = () => {
  const { dispatch, weekRows, names, store, dealItem } = useItemCompsCtx();
  const periods = usePeriods();
  const codes = usePairCodes();
  const sideNames = useSideNames();
  const [side, setSide] = useState<Side | null>(null);
  const items = useMemo(
    () =>
      dealItems(
        periods.now.flatMap((d) => weekRows[d.end]?.rows ?? []),
        codes,
        names,
        store,
      ),
    [periods, weekRows, codes, names, store],
  );

  const shown = items.filter((i) => !side || i.side === side);
  const open = shown.find((i) => i.code === dealItem) ?? shown[0];
  const choices = [{ value: null, label: "Both lists" }, ...SIDES.map((s) => ({ value: s, label: sideNames[s] }))];

  return (
    <div className="flex-1 min-h-0 flex">
      <div className="w-[340px] flex-shrink-0 flex flex-col min-h-0 border-r border-line_hair" data-help="deal-items">
        <div className="flex items-center gap-1.5 h-10 px-3 border-b border-brand_navy/15 bg-fill_soft flex-shrink-0">
          {choices.map((c) => (
            <button
              key={c.label}
              type="button"
              aria-pressed={side === c.value}
              onClick={() => setSide(c.value)}
              className={`cc-chip-btn text-[11px] truncate border ${
                side === c.value ? "bg-brand_navy border-brand_navy text-custom-white" : "bg-custom-white border-brand_line_2 text-content"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="cc-scroll">
          {shown.map((i) => (
            <DealItemRow key={i.code} item={i} selected={i.code === open?.code} onPick={() => dispatch(setCompDealItem(i.code))} />
          ))}
        </div>
      </div>
      {open ? (
        <DealDetail item={open} />
      ) : (
        <div className="flex-1 flex items-center justify-center text-[13px] font-medium text-content">No sales in these weeks</div>
      )}
    </div>
  );
};

export default Deals;
