// Utils
import { itemCount, money } from "../utils/format";

// Interfaces
import type { EvohBand, EvohPick } from "../interfaces";

interface SellThroughProps {
  bands: EvohBand[];
  pick: EvohPick;
  onPick: (pick: EvohPick) => void;
}

/** The items by how much of what came in has sold. A band narrows the grid to
 *  its items; clicking it again shows them all. */
const SellThrough = ({ bands, pick, onPick }: SellThroughProps) => (
  <div className="flex flex-col gap-1 -mx-2 text-content">
    {bands.map((b) => {
      const on = b.pick === pick;
      return (
        <button
          key={b.pick}
          type="button"
          aria-pressed={on}
          onClick={() => onPick(on ? "all" : b.pick)}
          className={`rounded-md border px-2 py-1.5 text-left transition-colors ${
            on
              ? "bg-filter_active border-filter_active_border"
              : "border-transparent hover:bg-fill_soft"
          }`}
        >
          <span className="flex items-baseline gap-2 text-[12px]">
            <span className="truncate font-semibold">{b.label}</span>
            <span className="flex-shrink-0 text-[11px] tabular-nums">{itemCount(b.items)}</span>
            <span
              className={`ml-auto flex-shrink-0 font-semibold tabular-nums ${
                b.value < 0 ? "text-severity_critical_text" : ""
              }`}
            >
              {money(b.value)}
            </span>
          </span>
          <span className="block h-2 mt-1 rounded-sm bg-fill_track overflow-hidden">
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
