// Utils
import { itemCount, money } from "../utils/format";

// Interfaces
import type { EvohBand, EvohPick } from "../interfaces";

interface SellThroughProps {
  bands: EvohBand[];
  pick: EvohPick;
  onPick: (pick: EvohPick) => void;
  /** Closer bands, for a short panel. */
  short: boolean;
}

/** The items by how much of what came in has sold. A band narrows the grid to
 *  its items; clicking it again shows them all. */
const SellThrough = ({ bands, pick, onPick, short }: SellThroughProps) => (
  <div className={`flex flex-col -mx-2 text-content ${short ? "" : "gap-1"}`}>
    {bands.map((b) => {
      const on = b.pick === pick;
      return (
        <button
          key={b.pick}
          type="button"
          aria-pressed={on}
          onClick={() => onPick(on ? "all" : b.pick)}
          className={`rounded-md border px-2 text-left ${short ? "py-px" : "py-1.5"} transition-colors ${
            on
              ? "bg-filter_active border-filter_active_border"
              : "border-transparent hover:bg-fill_soft"
          }`}
        >
          <span className={`flex items-baseline gap-2 ${short ? "text-[11px] leading-4" : "text-[12px]"}`}>
            <span className="truncate font-semibold">{short ? b.brief : b.label}</span>
            <span className="flex-shrink-0 text-[11px] tabular-nums">{itemCount(b.items)}</span>
            <span
              className={`ml-auto flex-shrink-0 font-semibold tabular-nums ${
                b.value < 0 ? "text-severity_critical_text" : ""
              }`}
            >
              {money(b.value)}
            </span>
          </span>
          <span className={`block rounded-sm bg-fill_track overflow-hidden ${short ? "h-1" : "h-2 mt-1"}`}>
            <span
              className={`block h-full rounded-sm cc-bar-x ${b.bar}`}
              style={{ width: `${b.width}%` }}
            />
          </span>
        </button>
      );
    })}
  </div>
);

export default SellThrough;
