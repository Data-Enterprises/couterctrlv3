// Hooks
import { memo } from "react";

// Utils
import { amount, COLS, COLS_NARROW, money, percent, ROW_FILL, TAGS } from "../utils/format";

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

/** One item: tinted and tagged when it sold more than it received or has no
 *  receiver, opening to its breakdown under it. */
const EvohListRow = ({ row: r, open, onToggle, onMenu, narrow }: EvohListRowProps) => {
  const tag = TAGS[r.flag];
  return (
    <div className={`border-b border-line_hair ${ROW_FILL[r.flag]}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onToggle(r.code)}
        onContextMenu={(e) => {
          e.preventDefault();
          onMenu({ x: e.clientX, y: e.clientY, upc: r.code });
        }}
        className="w-full grid items-center gap-2 px-2 py-1 min-h-[42px] text-left text-[13px] tabular-nums hover:bg-brand_navy/[0.04] transition-colors"
        style={{ gridTemplateColumns: narrow ? COLS_NARROW : COLS }}
      >
        <span className="min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="truncate font-medium" title={r.name}>
              {r.name}
            </span>
            {tag && (
              <span className={`flex-shrink-0 text-[10px] cc-tag ${tag.tone}`}>{tag.label}</span>
            )}
          </span>
          <span className="block truncate text-[11px]">
            {r.code}
            {narrow && ` | ${r.subDept}`}
          </span>
        </span>
        {!narrow && <span className="truncate text-[12px]">{r.subDept}</span>}
        <span className="text-right">{amount(r.received, r.weighed && r.received !== 0)}</span>
        <span className="text-right">{amount(r.sold, r.weighed)}</span>
        <span className="text-right font-semibold">{amount(r.count, r.weighed)}</span>
        <span className="text-right">{percent(r.sellThru)}</span>
        <span className="text-right">
          {money(r.cost)}
          {r.noCost && <span className="block text-[10px]">Retail</span>}
        </span>
        <span
          className={`text-right font-semibold ${r.value < 0 ? "text-severity_critical_text" : ""}`}
        >
          {money(r.value)}
        </span>
      </button>
      {open && <OpenedItem row={r} />}
    </div>
  );
};

export default memo(EvohListRow);
