// Hooks
import { Fragment } from "react";

// Utils
import { DAY_CARD } from "../../summary/utils/recapGrid";
import { barWidths, gapText } from "../utils";
import { amount, GAP, money, percent } from "../utils/format";

// Interfaces
import type { EvohRow } from "../interfaces";

// Components
import MovementBar from "./MovementBar";

interface OpenedItemProps {
  row: EvohRow;
}

/** Why an item has the value it has: received against sold on one scale, the
 *  coloured end being the gap between them, then count times cost. */
const OpenedItem = ({ row: r }: OpenedItemProps) => {
  const widths = barWidths(r);
  const gap = GAP[r.flag];
  const sums = [
    { label: "Count", value: amount(r.count, r.weighed), after: "×" },
    { label: r.noCost ? "Avg sold price" : "Cost", value: money(r.cost), after: "=" },
    { label: "EVOH", value: money(r.value), after: "", red: r.value < 0 },
  ];
  return (
    <div
      data-help="evoh-item"
      className={`mx-2 mb-2 grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] divide-x divide-line_hair animate-slidedown motion-reduce:animate-none ${DAY_CARD}`}
    >
      <div className="min-w-0 px-4 py-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[10px] cc-caps-strong">Received vs sold</span>
          {r.sellThru !== null && (
            <span className="flex-shrink-0 text-[12px]">
              <span className="text-[14px] font-bold tabular-nums">{percent(r.sellThru, 1)}</span>{" "}
              sell-through
            </span>
          )}
        </div>
        <MovementBar
          label="Received"
          value={amount(r.received, r.weighed && r.received !== 0)}
          width={widths.received}
        />
        <MovementBar
          label="Sold"
          value={amount(r.sold, r.weighed)}
          width={widths.sold}
          gap={{ width: widths.gap, bar: gap.bar }}
        />
        <div
          className={`flex items-center gap-1.5 mt-2 pl-[62px] text-[12px] font-semibold ${gap.ink}`}
        >
          <span className={`w-2.5 h-2.5 rounded-sm flex-shrink-0 ${gap.bar}`} aria-hidden />
          {gapText(r, amount(Math.abs(r.count), r.weighed))}
        </div>
      </div>
      <div className="min-w-0 px-4 py-3 flex flex-col justify-center">
        <div className="flex items-end justify-between gap-1 text-center">
          {sums.map((s) => (
            <Fragment key={s.label}>
              <div className="min-w-0">
                <div className="truncate text-[10px] cc-caps-strong">{s.label}</div>
                <div
                  className={`truncate text-[16px] font-bold tabular-nums ${
                    s.red ? "text-severity_critical_text" : ""
                  }`}
                >
                  {s.value}
                </div>
              </div>
              {s.after && <span className="pb-0.5 text-[14px]">{s.after}</span>}
            </Fragment>
          ))}
        </div>
        {!r.noCost && (
          <div className="flex items-baseline justify-between gap-2 mt-2.5 text-[12px] tabular-nums">
            <span className="truncate">At average sold price, {money(r.price)}</span>
            <span className="font-semibold">{money(r.priceValue)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default OpenedItem;
