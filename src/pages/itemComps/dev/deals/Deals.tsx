// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../hooks";
import {
  useDealItems,
  usePriorItems,
  useSideNames,
  useWeekLoad,
} from "../hooks/report";

// Redux
import { setCompDealItem } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { CARD, SIDES } from "../utils";
import { changeOf } from "../utils/format";
import { changePct } from "../utils/report";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import Segments from "../components/Segments";
import DealDetail from "./components/DealDetail";
import DealItemRow from "./components/DealItemRow";

/** What the deals did: the items sold on deal on the left, and the open one by week, price and store on the right. */
const Deals = () => {
  const { dispatch, dealItem } = useItemCompsCtx();
  const sideNames = useSideNames();
  const [side, setSide] = useState<Side | "both">("both");
  const items = useDealItems();
  const before = usePriorItems();
  const { state } = useWeekLoad();

  const shown = items.filter((i) => side === "both" || i.side === side);
  const open = shown.find((i) => i.code === dealItem) ?? shown[0];

  return (
    <div className="flex-1 min-h-0 flex gap-4 p-4">
      <div
        className={`w-[28%] min-w-[230px] max-w-[300px] flex-shrink-0 flex flex-col min-h-0 overflow-hidden text-content ${CARD}`}
        data-help="deal-items"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-3 py-2.5 border-b border-line_field flex-shrink-0">
          <span className="whitespace-nowrap text-[14px] font-bold">
            Items on deal
          </span>
          <Segments
            label="Which list"
            options={[
              { value: "both", label: "Both" },
              ...SIDES.map((s) => ({ value: s, label: sideNames[s] })),
            ]}
            value={side}
            onPick={setSide}
          />
        </div>
        <div className="flex justify-between px-3 py-1.5 cc-caps text-[11px] flex-shrink-0">
          <span>Item</span>
          <span>Deal sales</span>
        </div>
        <div className="cc-scroll">
          {shown.map((i) => (
            <DealItemRow
              key={i.code}
              item={i}
              change={changeOf(
                state,
                changePct(i.deal.sales, before[i.code]?.deal.sales ?? 0),
                "%",
              )}
              selected={i.code === open?.code}
              onPick={() => dispatch(setCompDealItem(i.code))}
            />
          ))}
        </div>
      </div>
      {open ? (
        <DealDetail item={open} />
      ) : (
        <EmptyPrompt
          className="flex-1"
          title="No deals"
          description="Nothing here sold under its regular price in these weeks"
        />
      )}
    </div>
  );
};

export default Deals;
