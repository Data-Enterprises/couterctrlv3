// Hooks
import { useSideNames, useStoreLabels } from "../../hooks/report";

// Utils
import { SIDES, TABLE_HEAD } from "../../utils";
import { measured } from "../../utils/carts";
import { cartGroups, STORE_COLS } from "../utils";

// Interfaces
import type { CartMeasure, StoreParts } from "../../interfaces";

interface CartStoresProps {
  measure: CartMeasure;
  stores: StoreParts[];
}

/** The four sets of carts at every store. It scrolls under its own headings. */
const CartStores = ({ measure, stores }: CartStoresProps) => {
  const names = useSideNames();
  const labels = useStoreLabels();
  return (
    <div className="min-h-0 mt-3 overflow-y-auto thin-scrollbar">
      <div className={`${STORE_COLS} sticky top-0 z-10 h-7 ${TABLE_HEAD}`}>
        <span>Store</span>
        {SIDES.flatMap((side) =>
          ["deal", "reg"].map((kind) => (
            <span
              key={`${side}-${kind}`}
              className="flex justify-end gap-1 min-w-0"
              title={names[side]}
            >
              <span className="truncate">{names[side]}</span>
              {kind}
            </span>
          )),
        )}
      </div>
      {stores.map((s) => (
        <div
          key={s.key}
          className={`${STORE_COLS} h-9 border-b border-line_hair text-[13px] tabular-nums`}
        >
          <span className="truncate font-semibold" title={labels[s.key]}>
            {labels[s.key]}
          </span>
          {cartGroups(s.sums, names).map((g) => (
            <span key={g.key} className="text-right">
              {measured(measure, g.sums)}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

export default CartStores;
