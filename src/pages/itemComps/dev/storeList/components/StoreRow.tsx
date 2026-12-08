// Hooks
import { useItemCompsCtx } from "../../hooks";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { SIDES } from "../../utils";
import { amount } from "../../utils/format";
import { bothOf, shareOfA, valueOf } from "../../utils/report";
import { STORE_COLS } from "../utils";

// Interfaces
import type { SideSums } from "../../interfaces";

interface StoreRowProps {
  name: string;
  sides: SideSums;
  selected: boolean;
  onPick: () => void;
  /** The whole group's row, in bold. */
  strong?: boolean;
}

/** A store's two lists side by side: their totals, the split as a bar, A's share, and both together. */
const StoreRow = ({
  name,
  sides,
  selected,
  onPick,
  strong = false,
}: StoreRowProps) => {
  const { metric } = useItemCompsCtx();
  const share = shareOfA(sides, metric);
  const a = valueOf(sides.A, metric);
  const b = valueOf(sides.B, metric);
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
            className={SIDE_FILL[s]}
            style={{ width: `${width[s]}%` }}
          />
        ))}
      </span>
      <span className="justify-self-end px-1.5 py-1 rounded bg-fill_track text-[12.5px] font-semibold text-content whitespace-nowrap tabular-nums">
        {share !== null
          ? `${share.toFixed(1)}%`
          : a > 0
            ? "Only A"
            : b > 0
              ? "Only B"
              : "—"}
      </span>
      <span className="text-right text-[13px] font-semibold text-content tabular-nums">
        {amount(bothOf(sides, metric), metric)}
      </span>
    </button>
  );
};

export default StoreRow;
