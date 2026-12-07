// Utils
import { CARD } from "../../utils";
import { measured } from "../utils";

// Interfaces
import type { CartGroup, CartMeasure } from "../interfaces";

interface CartChartProps {
  measure: CartMeasure;
  groups: CartGroup[];
}

/** One measure of the four sets of carts, as bars from zero. */
const CartChart = ({ measure, groups }: CartChartProps) => {
  const top = Math.max(0.01, ...groups.map((g) => measure.of(g.sums) ?? 0));
  return (
    <div className={`min-w-0 flex flex-col px-3.5 pt-3 pb-3.5 ${CARD}`}>
      <span className="text-[14px] font-bold">{measure.title}</span>
      <span className="pb-2 text-[12px]">{measure.sub}</span>
      {groups.map((g, i) => (
        <div key={g.key} className={`grid grid-cols-[minmax(0,92px)_minmax(0,1fr)_52px] gap-2 items-center h-7 tabular-nums ${i === 2 ? "mt-1.5" : ""}`}>
          <span className="truncate text-[12px]" title={g.label}>
            {g.label}
          </span>
          <span className="h-4">
            <span className={`block h-full rounded-r ${g.fill}`} style={{ width: `${(Math.max(0, measure.of(g.sums) ?? 0) / top) * 100}%` }} />
          </span>
          <span className="text-right text-[13px] font-bold">{measured(measure, g.sums)}</span>
        </div>
      ))}
    </div>
  );
};

export default CartChart;
