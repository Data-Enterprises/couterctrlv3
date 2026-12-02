// Utils
import { COMPARE_HATCH } from "./utils";

// Interfaces
import type { GroupedBarGroup } from "./interfaces";

interface GroupedBarsProps {
  groups: GroupedBarGroup[];
  /** The group whose readout is open; outlined. */
  picked: string | null;
  /** Left out where a group has nothing to open. */
  onPick?: (key: string) => void;
  mineName: string;
  theirsName: string;
}

/**
 * A compare chart that keeps one width however many groups there are: in each group the open store's bar and the
 * counterpart's side by side, each with its usual marked and a fill the page sets (its grade), the counterpart's
 * hatched. Click a group to pick it.
 */
const GroupedBars = ({ groups, picked, onPick, mineName, theirsName }: GroupedBarsProps) => {
  const max = Math.max(1, ...groups.flatMap((g) => [g.mine.value, g.theirs.value, g.mine.usual ?? 0, g.theirs.usual ?? 0]));
  const pct = (n: number) => `${(n / max) * 100}%`;

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5">
      <div className="flex-1 min-h-[160px] flex items-end gap-2.5 px-1 border-b border-brand_line">
        {groups.map((g) => (
          <button
            key={g.key}
            onClick={() => onPick?.(g.key)}
            disabled={!onPick}
            title={g.label}
            className={`flex-1 h-full flex items-end gap-0.5 rounded-sm ${picked === g.key ? "outline outline-2 outline-offset-2 outline-brand_navy" : ""}`}
          >
            {[g.mine, g.theirs].map((b, i) => (
              <span key={i} className="relative flex-1 h-full flex items-end">
                <span className={`w-full rounded-t ${b.tone}`} style={{ height: pct(b.value), backgroundImage: i === 1 ? COMPARE_HATCH : undefined }} />
                {/* Measured against the whole chart, not the bar, so the mark sits at the usual's own height. */}
                {b.usual !== null && <span className="absolute -left-0.5 -right-0.5 h-0.5 bg-content" style={{ bottom: pct(b.usual) }} />}
              </span>
            ))}
          </button>
        ))}
      </div>
      <div className="flex gap-2.5 px-1">
        {groups.map((g) => (
          <span key={g.key} className="flex-1 text-center text-[11px] text-content/95">
            {g.label}
          </span>
        ))}
      </div>
      <div className="flex gap-4 text-[11px] text-content/95">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-brand_navy/30" />
          {mineName} (left bar)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-brand_navy/30" style={{ backgroundImage: COMPARE_HATCH }} />
          {theirsName} (right bar, hatched)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-content" />
          its usual
        </span>
      </div>
    </div>
  );
};

export default GroupedBars;
