// Hooks
import { useSideNames } from "../hooks/report";
import { useCarts } from "../hooks/receipts";

// Utils
import { SIDES } from "../utils";
import { CART_FIGURES, SPLIT_COLS } from "./utils";

// Components
import ListBadge from "../../../../components-dev/compare/ListBadge";
import CartCard from "./components/CartCard";

/** The carts each list was in: how big they were, and whether a deal brought a bigger one than the regular price did. */
const Baskets = () => {
  const { sums } = useCarts();
  const names = useSideNames();
  const columns = SIDES.flatMap((side) => [
    { key: `${side}-deal`, side, label: `${names[side]} deal`, sums: sums[side].deal },
    { key: `${side}-regular`, side, label: `${names[side]} regular`, sums: sums[side].regular },
  ]);

  return (
    <div className="cc-scroll" data-help="baskets">
      <div className="grid grid-cols-2 divide-x divide-line_hair border-b border-line_hair">
        {SIDES.map((side) => (
          <CartCard key={side} side={side} name={names[side]} sums={sums[side].all} />
        ))}
      </div>
      <div className="flex items-center gap-2.5 px-4 pt-2.5 pb-2 text-content">
        <span className="flex-1 text-[13px] font-semibold">Deal price | Regular price</span>
        <span className="text-[12px]">A cart with both counts as a deal cart</span>
      </div>
      <div className={`${SPLIT_COLS} h-7 mx-4 rounded-md bg-fill_soft cc-caps text-[10px]`}>
        <span />
        {columns.map((c) => (
          <span key={c.key} className="flex items-center justify-end gap-1.5 min-w-0">
            <ListBadge side={c.side} />
            <span className="truncate">{c.label}</span>
          </span>
        ))}
      </div>
      <div className="px-4 pt-0.5 pb-2">
        {CART_FIGURES.map((f) => (
          <div key={f.label} className={`${SPLIT_COLS} h-[34px] rounded-md even:bg-row_stripe text-[13px] text-content tabular-nums`}>
            <span className="font-medium">{f.label}</span>
            {columns.map((c) => (
              <span key={c.key} className="text-right font-semibold">
                {f.of(c.sums)}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Baskets;
