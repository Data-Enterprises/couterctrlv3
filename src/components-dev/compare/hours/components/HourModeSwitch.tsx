// Interfaces
import type { HourCompareMode } from "../interfaces";

interface HourModeSwitchProps {
  /** The page's words for the two modes: Totals and Share, or Money and Mix. */
  labels: Record<HourCompareMode, string>;
  mode: HourCompareMode;
  onMode: (mode: HourCompareMode) => void;
}

/** The head's switch between each store's totals and each hour's share of its day. */
const HourModeSwitch = ({ labels, mode, onMode }: HourModeSwitchProps) => (
  <span className="inline-flex rounded-full border border-brand_line overflow-hidden flex-shrink-0">
    {(["totals", "share"] as const).map((m) => (
      <button
        key={m}
        onClick={() => onMode(m)}
        className={`text-[11.5px] font-semibold px-2.5 py-1 transition-colors ${
          mode === m ? "bg-brand_navy text-custom-white" : "bg-custom-white text-content hover:bg-fill_soft"
        }`}
      >
        {labels[m]}
      </button>
    ))}
  </span>
);

export default HourModeSwitch;
