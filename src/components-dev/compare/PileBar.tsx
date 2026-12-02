// Interfaces
import type { PileSegment } from "./interfaces";

interface PileBarProps {
  segments: PileSegment[];
  helpAnchor?: string;
  className?: string;
}

/** The bar a comparison's head draws its piles in ("$X behind | $Y ahead", "in both | only here | only there"), each part written where it is drawn. */
const PileBar = ({ segments, helpAnchor, className = "" }: PileBarProps) => (
  <span data-help={helpAnchor} className={`flex h-7 rounded-md overflow-hidden bg-bkg text-[12px] font-semibold ${className}`}>
    {segments.map((s) => (
      <span
        key={s.key}
        className={`flex items-center px-2.5 whitespace-nowrap overflow-hidden ${s.tone} ${s.grow ? "flex-1" : ""}`}
        style={s.grow ? undefined : { width: `${Math.max(s.minPct, s.share * 100)}%` }}
      >
        <span className="truncate">{s.label}</span>
      </span>
    ))}
  </span>
);

export default PileBar;
