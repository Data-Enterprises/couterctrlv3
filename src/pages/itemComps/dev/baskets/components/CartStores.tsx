// Hooks
import { useCartLoad, usePriorCartStores } from "../../hooks/carts";
import { useSideNames, useStoreLabels } from "../../hooks/report";

// Utils
import { SIDES } from "../../utils";
import { SIDE_RULE, storeSides, STORE_COLS } from "../utils";

// Interfaces
import type { CartMeasure, StoreParts } from "../../interfaces";

// Components
import SideDot from "../../components/SideDot";
import StoreGap from "./StoreGap";

interface CartStoresProps {
  measure: CartMeasure;
  stores: StoreParts[];
}

/** Every store's deal over regular gap for each list, with its deal and regular carts under it. It scrolls under its own headings. */
const CartStores = ({ measure, stores }: CartStoresProps) => {
  const names = useSideNames();
  const labels = useStoreLabels();
  const before = usePriorCartStores();
  const state = useCartLoad().state.prior;
  return (
    <div className="min-h-0 mt-3 overflow-y-auto thin-scrollbar">
      <div
        className={`${STORE_COLS} sticky top-0 z-10 h-[30px] bg-custom-white cc-caps text-[11px]`}
      >
        <span>Store</span>
        {SIDES.map((side) => (
          <span
            key={side}
            className={`h-full flex items-center justify-end gap-1.5 min-w-0 px-3 border-b-2 ${SIDE_RULE[side]}`}
            title={names[side]}
          >
            <SideDot side={side} small />
            <span className="truncate">{names[side]} deal over regular</span>
          </span>
        ))}
      </div>
      {stores.map((s, i) => (
        <div
          key={s.key}
          className={`${STORE_COLS} h-[54px] rounded-md text-[13px] tabular-nums ${i % 2 ? "bg-row_stripe" : ""}`}
        >
          <span className="truncate font-semibold" title={labels[s.key]}>
            {labels[s.key]}
          </span>
          {storeSides(measure, s.sums, before[s.key]?.sums, state).map(
            (c) => (
              <StoreGap key={c.side} cell={c} />
            ),
          )}
        </div>
      ))}
    </div>
  );
};

export default CartStores;
