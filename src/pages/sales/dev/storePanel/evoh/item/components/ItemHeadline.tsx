// Utils
import { gapText } from "../../utils";
import { amount, GAP, money } from "../../utils/format";

// Interfaces
import type { EvohRow } from "../../interfaces";

interface ItemHeadlineProps {
  row: EvohRow;
}

/** The item's value on hand, beside what is left and the sum it comes from. */
const ItemHeadline = ({ row: r }: ItemHeadlineProps) => {
  const gap = GAP[r.flag];
  return (
    <div className="flex items-end justify-between gap-2.5">
      <div className="flex-shrink-0">
        <div className="text-[10px] cc-caps-strong">Est. value on hand</div>
        <div
          className={`text-[26px] leading-[34px] font-bold tabular-nums ${
            r.value < 0 ? "text-severity_critical_text" : ""
          }`}
        >
          {money(r.value)}
        </div>
      </div>
      <div className="min-w-0 pb-1 text-right text-[12.5px] leading-[18px] tabular-nums">
        <div className={`flex items-center justify-end gap-1.5 font-semibold ${gap.ink}`}>
          <span className={`w-2.5 h-2.5 rounded-sm flex-shrink-0 ${gap.bar}`} aria-hidden />
          {gapText(r, amount(Math.abs(r.count), r.weighed))}
        </div>
        <div>
          {amount(r.count, r.weighed)} × {money(r.cost)} {r.noCost ? "avg sold price" : "cost"}
        </div>
      </div>
    </div>
  );
};

export default ItemHeadline;
