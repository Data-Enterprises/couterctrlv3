// Hooks
import { memo } from "react";

// Utils
import { amount, COLS, COLS_NARROW, money, percent } from "../utils/format";

// Interfaces
import type { EvohRow } from "../interfaces";

// Components
import OpenedItem from "./OpenedItem";

interface EvohListRowProps {
  row: EvohRow;
  open: boolean;
  onToggle: (code: string) => void;
  onMenu: (menu: { x: number; y: number; upc: string }) => void;
  narrow: boolean;
}

/** One item on one line, striped like Summary's item list, opening to its
 *  breakdown under it. What sold more than it received is in red; a dash is
 *  nothing received, or no cost on file. */
const EvohListRow = ({ row: r, open, onToggle, onMenu, narrow }: EvohListRowProps) => {
  const over = r.count < 0 ? "text-severity_critical_text" : "";
  return (
    <div className="border-b border-line_hair even:bg-row_stripe">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onToggle(r.code)}
        onContextMenu={(e) => {
          e.preventDefault();
          onMenu({ x: e.clientX, y: e.clientY, upc: r.code });
        }}
        className={`w-full grid items-center px-[18px] h-[34px] text-left text-[13px] tabular-nums hover:bg-brand_navy/[0.04] transition-colors ${
          narrow ? "gap-2" : "gap-3"
        }`}
        style={{ gridTemplateColumns: narrow ? COLS_NARROW : COLS }}
      >
        <span className="truncate">{r.code}</span>
        <span className="truncate" title={r.name}>
          {r.name}
        </span>
        <span className="truncate">{r.subDept}</span>
        <span className="text-right font-semibold">
          {r.received > 0 ? amount(r.received, r.weighed) : "—"}
        </span>
        <span className="text-right font-semibold">{amount(r.sold, r.weighed)}</span>
        <span className={`text-right font-semibold ${over}`}>{amount(r.count, r.weighed)}</span>
        <span className="text-right font-semibold">{percent(r.sellThru)}</span>
        <span
          className="text-right font-semibold"
          title={
            r.noCost
              ? `No cost on file: valued at its average sold price, ${money(r.price)}`
              : undefined
          }
        >
          {r.noCost ? "—" : money(r.cost)}
        </span>
        <span className={`text-right font-semibold ${over}`}>{money(r.value)}</span>
      </button>
      {open && <OpenedItem row={r} />}
    </div>
  );
};

export default memo(EvohListRow);
