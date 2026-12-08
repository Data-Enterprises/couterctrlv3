// Hooks
import { useStoreLabels } from "../../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { TABLE_HEAD } from "../../utils";
import { STORE_COLS } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { DealStore } from "../interfaces";

// Components
import UnitsBar from "./UnitsBar";

interface StoreSlideProps {
  stores: DealStore[];
  side: Side;
}

/** The item at each store that sold it: units on deal, its regular price there, and the average deal price. */
const StoreSlide = ({ stores, side }: StoreSlideProps) => {
  const labels = useStoreLabels();
  const most = Math.max(1, ...stores.map((s) => s.deal));

  return (
    <div className="cc-scroll">
      <div className={`${STORE_COLS} sticky top-0 z-10 h-7 ${TABLE_HEAD}`}>
        <span>Store</span>
        <span>Units on deal</span>
        <span className="text-right">Regular</span>
        <span className="text-right">Avg deal</span>
      </div>
      {stores.map((s) => (
        <div
          key={s.key}
          className={`${STORE_COLS} h-9 border-b border-line_hair text-[13px] tabular-nums`}
        >
          <span className="truncate font-semibold" title={labels[s.key]}>
            {labels[s.key]}
          </span>
          <UnitsBar units={s.deal} most={most} fill={SIDE_FILL[side]} />
          <span className="text-right">
            {s.regular === null ? "—" : formatCurrency2(s.regular)}
          </span>
          <span className="text-right font-semibold">
            {s.price === null ? "—" : formatCurrency2(s.price)}
          </span>
        </div>
      ))}
    </div>
  );
};

export default StoreSlide;
