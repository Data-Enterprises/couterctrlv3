// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { SIDE_RULE } from "../../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { AlongItem } from "../../interfaces";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface AlongListProps {
  side: Side;
  name: string;
  items: AlongItem[];
  /** The carts that held this list, and those that held the other as well. */
  carts: number;
  both: number;
  /** The codes in both columns. */
  shared: Set<string>;
  /** The biggest share in either column: a full bar. */
  scale: number;
}

/** One list's column: what its carts also held, and in what share of them. */
const AlongList = ({ side, name, items, carts, both, shared, scale }: AlongListProps) => (
  <div className="flex flex-col min-w-0 min-h-0 px-4 pt-2.5">
    <div className={`flex items-center gap-1.5 pb-1.5 border-b-2 flex-shrink-0 ${SIDE_RULE[side]}`}>
      <ListBadge side={side} />
      <span className="truncate text-[13px] font-bold text-content">In {name} carts</span>
      {carts > 0 && <span className="text-[12px] text-content whitespace-nowrap">{((both / carts) * 100).toFixed(1)}% held both lists</span>}
      <div className="flex-1" />
      <span className="cc-caps text-[10px] whitespace-nowrap">Share of carts</span>
    </div>
    <div className="cc-scroll pt-1 pb-2">
      {items.map((i, n) => {
        const share = i.carts / Math.max(1, carts);
        return (
          <div
            key={i.code}
            className="grid grid-cols-[18px_minmax(0,1fr)_minmax(60px,140px)_52px] gap-2.5 items-center h-[34px] px-2 rounded-md even:bg-row_stripe text-content tabular-nums"
          >
            <span className="text-[12px]">{n + 1}</span>
            <span className="flex items-center gap-2 min-w-0">
              <span className="truncate text-[13px] font-medium" title={`${i.name} | ${i.code}`}>
                {i.name}
              </span>
              {shared.has(i.code) && (
                <span className="px-2 py-0.5 rounded-full bg-fill_track text-[11px] font-medium whitespace-nowrap">In both</span>
              )}
            </span>
            <span className="h-2 rounded-full overflow-hidden bg-fill_track">
              <span className={`block h-full ${SIDE_FILL[side]}`} style={{ width: `${(share / scale) * 100}%` }} />
            </span>
            <span className="text-right text-[13px] font-semibold">{(share * 100).toFixed(1)}%</span>
          </div>
        );
      })}
      {!items.length && <p className="px-2 py-2 text-[12px] text-content">Nothing else was in these carts.</p>}
    </div>
  </div>
);

export default AlongList;
