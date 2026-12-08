// Hooks
import { useItemCompsCtx } from "../../hooks";

// Utils
import { changeText, TABLE_HEAD } from "../../utils";
import { amount, signedAmount } from "../../utils/format";
import { valueOf } from "../../utils/report";
import { WEEKS } from "../../utils/weeks";
import { ITEM_COLS } from "../utils";

// Interfaces
import type { CompItem } from "../../interfaces";

// Components
import SideDot from "../../components/SideDot";

interface StepItemsProps {
  items: CompItem[];
}

/** One step's items from both lists, biggest change first. */
const StepItems = ({ items }: StepItemsProps) => {
  const { metric } = useItemCompsCtx();
  if (!items.length)
    return <p className="px-2 text-[12px]">None in either list.</p>;

  return (
    <div className="cc-scroll">
      <div className={`${ITEM_COLS} sticky top-0 z-10 h-7 ${TABLE_HEAD}`}>
        <span />
        <span>Item</span>
        <span className="text-right">Last {WEEKS} weeks</span>
        <span className="text-right">Prior {WEEKS} weeks</span>
        <span className="text-right">Change</span>
      </div>
      {items.map((i) => {
        const now = valueOf(i.sums.now, metric);
        const was = valueOf(i.sums.prior, metric);
        return (
          <div
            key={i.code}
            className={`${ITEM_COLS} h-11 border-b border-line_hair text-[13px] tabular-nums`}
          >
            <SideDot side={i.side} />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-semibold" title={i.name}>
                {i.name}
              </span>
              <span className="block text-[11px]">{i.code}</span>
            </span>
            <span className="text-right font-semibold">
              {now ? amount(now, metric) : "No sales"}
            </span>
            <span className="text-right">
              {was ? amount(was, metric) : "—"}
            </span>
            <span className={`text-right font-bold ${changeText(now >= was)}`}>
              {signedAmount(now - was, metric)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default StepItems;
