// Hooks
import { useMemo, useState } from "react";
import { useItemCompsCtx } from "../hooks";
import { usePairCodes, usePeriods, useSideNames } from "../hooks/report";

// Redux
import { setCompDealItem } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { CARD, SIDES } from "../utils";
import { dealItems } from "../utils/deals";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import Segments from "../components/Segments";
import DealDetail from "./components/DealDetail";
import DealItemRow from "./components/DealItemRow";

/** What the deals did: the items sold on deal on the left, and the open one by week, price and store on the right. */
const Deals = () => {
  const { dispatch, weekRows, names, store, dealItem } = useItemCompsCtx();
  const periods = usePeriods();
  const codes = usePairCodes();
  const sideNames = useSideNames();
  const [side, setSide] = useState<Side | "both">("both");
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

  const shown = items.filter((i) => side === "both" || i.side === side);
  const open = shown.find((i) => i.code === dealItem) ?? shown[0];

  return (
    <div className="flex-1 min-h-0 flex gap-4 p-4">
      <div className={`w-[28%] min-w-[230px] max-w-[300px] flex-shrink-0 flex flex-col min-h-0 overflow-hidden text-content ${CARD}`} data-help="deal-items">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-3 py-2.5 border-b border-line_field flex-shrink-0">
          <span className="whitespace-nowrap text-[14px] font-bold">Items on deal</span>
          <Segments
            label="Which list"
            options={[{ value: "both", label: "Both" }, ...SIDES.map((s) => ({ value: s, label: sideNames[s] }))]}
            value={side}
            onPick={setSide}
          />
        </div>
        <div className="flex justify-between px-3 py-1.5 cc-caps text-[11px] flex-shrink-0">
          <span>Item</span>
          <span>Deal sales | share</span>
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
        <EmptyPrompt className="flex-1" title="No deals" description="Nothing here sold under its regular price in these weeks" />
      )}
    </div>
  );
};

export default Deals;
