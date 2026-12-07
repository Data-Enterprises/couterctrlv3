// Utils
import { EXPORT_MODES } from "../utils";

// Interfaces
import type { ExportMode } from "../interfaces";

interface ModeBarProps {
  mode: ExportMode;
  onMode: (mode: ExportMode) => void;
}

/** An export window's Presets / Custom switch, with what the open side does. */
const ModeBar = ({ mode, onMode }: ModeBarProps) => (
  <div className="flex items-center gap-3 px-5 pt-3.5 pb-1.5 flex-shrink-0">
    <div className="flex gap-0.5 p-[3px] rounded-lg bg-brand_line">
      {EXPORT_MODES.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          aria-pressed={mode === key}
          onClick={() => onMode(key)}
          className={`h-[30px] px-3.5 rounded-md text-[13px] font-semibold transition-colors ${
            mode === key ? "bg-custom-white text-brand_navy shadow-sm" : "text-brand_slate hover:text-brand_navy"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
    <p className="text-[12.5px] text-brand_slate">{EXPORT_MODES.find((m) => m.key === mode)?.hint}</p>
  </div>
);

export default ModeBar;
