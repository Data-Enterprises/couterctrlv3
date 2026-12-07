// Interfaces
import type { HourBreakdown } from "../interfaces";

interface PairedLinesProps {
  breakdown: HourBreakdown;
  mineShort: string;
  theirsShort: string;
  fmt: (v: number) => string;
}

/** The picked hour broken down (by type, by department), in the measure bars' box: a line each, the two stores' bars navy over slate. */
const PairedLines = ({ breakdown, mineShort, theirsShort, fmt }: PairedLinesProps) => {
  const max = Math.max(1, ...breakdown.lines.flatMap((l) => [l.mine, l.theirs]));
  return (
    <div className="rounded-lg bg-bkg px-3.5 py-2.5 min-w-0">
      <div className="flex items-baseline gap-3">
        <span className="text-[11.5px] font-bold uppercase tracking-wide text-content/95">{breakdown.title}</span>
        <span className="ml-auto text-[12px] text-content/95 truncate">
          {mineShort} on top, {theirsShort} under
        </span>
      </div>
      <div className="flex flex-col gap-1.5 mt-2">
        {breakdown.lines.map((l) => (
          <span key={l.name} className="grid grid-cols-[168px_minmax(0,1fr)_104px] items-center gap-2.5 text-[13px]">
            <span className="truncate text-content/95" title={l.name}>
              {l.name}
            </span>
            <span className="flex flex-col gap-[3px] min-w-0">
              {[
                { key: "mine", value: l.mine, fill: "bg-brand_navy" },
                { key: "theirs", value: l.theirs, fill: "bg-store_compare" },
              ].map((b) => (
                <span key={b.key} className="block h-[7px] rounded-sm bg-custom-white">
                  <span className={`block h-[7px] rounded-sm ${b.fill}`} style={{ width: `${(b.value / max) * 100}%` }} />
                </span>
              ))}
            </span>
            <span className="flex flex-col items-end text-[12.5px] tabular-nums text-content">
              <span className="font-bold">{fmt(l.mine)}</span>
              <span>{fmt(l.theirs)}</span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default PairedLines;
