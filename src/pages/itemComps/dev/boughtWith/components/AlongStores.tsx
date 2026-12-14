// Hooks
import { useSideNames, useStoreLabels } from "../../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { SIDES, TABLE_HEAD } from "../../utils";
import { amount } from "../../utils/format";
import { shareText, storeMoved, STORE_COLS } from "../utils";

// Interfaces
import type { LoadState } from "../../interfaces";
import type { AlongStore } from "../interfaces";

// Components
import ValueOver from "../../components/ValueOver";

interface AlongStoresProps {
  stores: AlongStore[];
  /** Whether the weeks before are in, for each share's change. */
  prior: LoadState;
}

/** The item's share of each list's carts at every store, the busiest first, each over its change on the prior weeks. */
const AlongStores = ({ stores, prior }: AlongStoresProps) => {
  const names = useSideNames();
  const labels = useStoreLabels();
  const most =
    Math.max(
      ...stores.flatMap((s) => SIDES.map((side) => s.share[side] ?? 0)),
    ) || 1;

  return (
    <div className="cc-scroll">
      <div className={`${STORE_COLS} sticky top-0 z-10 h-7 ${TABLE_HEAD}`}>
        <span>Store</span>
        <span className="truncate">Share of baskets</span>
        {SIDES.map((side) => (
          <span key={side} className="truncate text-right" title={names[side]}>
            {names[side]}
          </span>
        ))}
      </div>
      {stores.map((s) => (
        <div
          key={s.key}
          className={`${STORE_COLS} h-11 border-b border-line_hair text-[13px] tabular-nums`}
        >
          <span className="truncate font-semibold" title={labels[s.key]}>
            {labels[s.key]}
          </span>
          <span className="flex flex-col gap-0.5">
            {SIDES.map((side) => (
              <span
                key={side}
                className={`h-[7px] rounded-r cc-bar-x ${SIDE_FILL[side]}`}
                style={{ width: `${((s.share[side] ?? 0) / most) * 100}%` }}
              />
            ))}
          </span>
          {SIDES.map((side) => (
            <span
              key={side}
              className="flex justify-end"
              title={`${amount(s.held[side], "qty")} of ${amount(s.carts[side], "qty")} ${names[side]} baskets`}
            >
              <ValueOver change={storeMoved(s, side, prior)}>
                {shareText(s.share[side])}
              </ValueOver>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

export default AlongStores;
