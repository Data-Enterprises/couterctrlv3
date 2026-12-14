// Hooks
import { useCartLoad, usePriorCartStores } from "../../hooks/carts";
import { useSideNames, useStoreLabels } from "../../hooks/report";

// Utils
import { SIDES, TABLE_HEAD } from "../../utils";
import { storeCells, STORE_COLS } from "../utils";

// Interfaces
import type { CartMeasure, StoreParts } from "../../interfaces";

// Components
import ValueOver from "../../components/ValueOver";

interface CartStoresProps {
  measure: CartMeasure;
  stores: StoreParts[];
}

/** The four sets of carts at every store, each over its change on the prior weeks, on zebra rows. It scrolls under its own headings. */
const CartStores = ({ measure, stores }: CartStoresProps) => {
  const names = useSideNames();
  const labels = useStoreLabels();
  const before = usePriorCartStores();
  const state = useCartLoad().state.prior;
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
      {/* The heading is the first child, so the odd rows take the stripe. */}
      {stores.map((s) => (
        <div
          key={s.key}
          className={`${STORE_COLS} h-11 rounded-md odd:bg-row_stripe text-[13px] tabular-nums`}
        >
          <span className="truncate font-semibold" title={labels[s.key]}>
            {labels[s.key]}
          </span>
          {storeCells(measure, s.sums, before[s.key]?.sums, state).map((c) => (
            <ValueOver key={c.key} change={c.change}>
              {c.value}
            </ValueOver>
          ))}
        </div>
      ))}
    </div>
  );
};

export default CartStores;
