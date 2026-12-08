// Hooks
import { useStoreLabels, useWeekLoad } from "../../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { TABLE_HEAD } from "../../utils";
import { changeOf, uncoloured } from "../../utils/format";
import { changePct } from "../../utils/report";
import { STORE_COLS } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { ByPeriod } from "../../interfaces";
import type { DealStore } from "../interfaces";

// Components
import ValueOver from "../../components/ValueOver";
import UnitsBar from "./UnitsBar";

interface StoreSlideProps {
  stores: ByPeriod<DealStore[]>;
  side: Side;
}

/** The item at each store that sold it: units on deal and the average deal price, each over its change, and its regular price there. A price's change has no colour. */
const StoreSlide = ({ stores, side }: StoreSlideProps) => {
  const labels = useStoreLabels();
  const { state } = useWeekLoad();
  const most = Math.max(1, ...stores.now.map((s) => s.deal));
  const before = new Map(stores.prior.map((s) => [s.key, s]));
  const change = (now: number | null, then: number | null | undefined) =>
    changeOf(state, now === null ? null : changePct(now, then ?? 0), "%");

  return (
    <div className="cc-scroll">
      <div className={`${STORE_COLS} sticky top-0 z-10 h-7 ${TABLE_HEAD}`}>
        <span>Store</span>
        <span>Units on deal</span>
        <span className="text-right">Regular</span>
        <span className="text-right">Avg deal</span>
      </div>
      {stores.now.map((s) => (
        <div
          key={s.key}
          className={`${STORE_COLS} h-11 border-b border-line_hair text-[13px] tabular-nums`}
        >
          <span className="truncate font-semibold" title={labels[s.key]}>
            {labels[s.key]}
          </span>
          <UnitsBar
            units={s.deal}
            most={most}
            fill={SIDE_FILL[side]}
            change={change(s.deal, before.get(s.key)?.deal)}
          />
          <span className="text-right">
            {s.regular === null ? "—" : formatCurrency2(s.regular)}
          </span>
          <ValueOver
            change={
              s.price === null
                ? undefined
                : uncoloured(change(s.price, before.get(s.key)?.price))
            }
          >
            {s.price === null ? "—" : formatCurrency2(s.price)}
          </ValueOver>
        </div>
      ))}
    </div>
  );
};

export default StoreSlide;
