// Utils
import { columnShare } from "../../utils";
import { measured } from "../../utils/carts";

// Interfaces
import type { CartMeasure } from "../../interfaces";
import type { CartGroup } from "../interfaces";

interface CartColumnsProps {
  measure: CartMeasure;
  groups: CartGroup[];
}

/** The four sets of carts as columns from zero, taking the height the stores leave. */
const CartColumns = ({ measure, groups }: CartColumnsProps) => {
  const most = Math.max(...groups.map((g) => measure.of(g.sums) ?? 0));
  return (
    <div className="flex-1 min-h-[40%] grid grid-cols-4 text-center">
      {groups.map((g) => {
        const share = columnShare(measure.of(g.sums) ?? 0, most);
        return (
          <div key={g.key} className="min-w-0 flex flex-col">
            <div className="flex-1 flex flex-col items-center border-b border-line_strong">
              <span style={{ flexGrow: 1 - share }} />
              <span className="leading-5 text-[14px] font-bold tabular-nums">
                {measured(measure, g.sums)}
              </span>
              <span
                className={`w-[60%] max-w-[72px] rounded-t-[3px] ${share > 0 ? "min-h-[2px]" : ""} ${g.fill}`}
                style={{ flexGrow: share }}
              />
            </div>
            <span className="px-1 pt-1 truncate text-[12px]" title={g.label}>
              {g.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default CartColumns;
