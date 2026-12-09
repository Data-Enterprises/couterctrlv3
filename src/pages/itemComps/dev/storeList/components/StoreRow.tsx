// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useWeekLoad } from "../../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { SIDES } from "../../utils";
import { amount, changeOf } from "../../utils/format";
import {
  bothOf,
  changePct,
  changePts,
  shareOfA,
  valueOf,
} from "../../utils/report";
import { STORE_COLS } from "../utils";

// Interfaces
import type { ByPeriod, SideSums } from "../../interfaces";

// Components
import ValueOver from "../../components/ValueOver";

interface StoreRowProps {
  name: string;
  lists: ByPeriod<SideSums>;
  selected: boolean;
  onPick: () => void;
  /** The whole group's row, in bold. */
  strong?: boolean;
}

/** A store's two lists side by side: their totals, the split as a bar, then A's share and both together, each over its change on the prior weeks. */
const StoreRow = ({
  name,
  lists: { now, prior },
  selected,
  onPick,
  strong = false,
}: StoreRowProps) => {
  const { metric } = useItemCompsCtx();
  const { state } = useWeekLoad();
  const share = shareOfA(now, metric);
  const total = bothOf(now, metric);
  const a = valueOf(now.A, metric);
  const b = valueOf(now.B, metric);
  const width = {
    A: share ?? (a > 0 ? 100 : 0),
    B: share === null ? (b > 0 ? 100 : 0) : 100 - share,
  };

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      className={`w-full ${STORE_COLS} p-3 text-left transition-colors border-l-2 border-b border-b-brand_navy/15 ${
        selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
      }`}
    >
      <span className="min-w-0">
        <span
          className={`block truncate text-[13px] text-content ${strong ? "font-bold" : "font-medium"}`}
        >
          {name}
        </span>
        <span className="block truncate text-[12px] text-content/95">
          A{" "}
          <span className="font-semibold">
            {a ? amount(a, metric) : "No sales"}
          </span>{" "}
          | B{" "}
          <span className="font-semibold">
            {b ? amount(b, metric) : "No sales"}
          </span>
        </span>
      </span>
      <span className="flex h-4 rounded overflow-hidden bg-fill_track">
        {SIDES.map((s) => (
          <span
            key={s}
            className={`cc-bar-x ${s === "B" ? "origin-right" : ""} ${SIDE_FILL[s]}`}
            style={{ width: `${width[s]}%` }}
          />
        ))}
      </span>
      <span className="justify-self-end px-1.5 py-0.5 rounded bg-fill_track text-[13px] text-content">
        <ValueOver
          change={
            share === null
              ? undefined
              : changeOf(
                  state,
                  changePts(share, shareOfA(prior, metric)),
                  " pts",
                )
          }
        >
          {share !== null
            ? `${share.toFixed(1)}%`
            : a > 0
              ? "Only A"
              : b > 0
                ? "Only B"
                : "—"}
        </ValueOver>
      </span>
      <span className="text-[13px] text-content">
        <ValueOver
          change={changeOf(state, changePct(total, bothOf(prior, metric)), "%")}
        >
          {amount(total, metric)}
        </ValueOver>
      </span>
    </button>
  );
};

export default StoreRow;
