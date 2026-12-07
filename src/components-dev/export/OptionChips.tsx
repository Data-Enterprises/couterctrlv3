// Utils
import { CHIP_DOT, CHIP_ON } from "./utils";

// Interfaces
import type { OptionChip } from "./interfaces";

interface OptionChipsProps<K extends string> {
  /** What is being chosen: "Grades", "Rows", "Days". */
  label?: string;
  chips: OptionChip<K>[];
  on: (id: K) => boolean;
  onPick: (id: K) => void;
  /** A line under the chips, such as what picking none means. */
  hint?: string;
}

/** A dataset's options as chips: a grade takes its severity colours when it is on, anything else the filter blue. */
const OptionChips = <K extends string>({ label, chips, on, onPick, hint }: OptionChipsProps<K>) => (
  <div>
    <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label={label}>
      {label && <span className="text-[12px] font-semibold text-brand_slate mr-1">{label}</span>}
      {chips.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={on(c.id)}
          disabled={c.disabled}
          onClick={() => onPick(c.id)}
          className={`h-[30px] inline-flex items-center gap-1.5 px-3 rounded-full border text-[12.5px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            on(c.id) ? CHIP_ON[c.tone ?? "plain"] : "bg-custom-white border-brand_line_2 text-content hover:border-brand_slate"
          }`}
        >
          {c.tone && <span className={`w-2 h-2 rounded-full ${CHIP_DOT[c.tone]}`} />}
          {c.label}{" "}
          {c.count !== undefined && <span className="font-mono text-[11.5px]">{c.count.toLocaleString()}</span>}
        </button>
      ))}
    </div>
    {hint && <p className="text-[12px] leading-snug text-brand_slate mt-1.5">{hint}</p>}
  </div>
);

export default OptionChips;
