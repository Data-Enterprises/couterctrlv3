// Utils
import { WEEK_COLS } from "../utils";

// Interfaces
import type { MovementWeek } from "../interfaces";

// Components
import { ChevronRightIcon } from "@heroicons/react/20/solid";
import LineFigures from "./LineFigures";

interface WeekLineProps {
  week: MovementWeek;
  weighed: boolean;
  open: boolean;
  onToggle: () => void;
}

/** One week on a line, opening to its seven days. */
const WeekLine = ({ week, weighed, open, onToggle }: WeekLineProps) => (
  <div className="border-b border-line_hair">
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className={`${WEEK_COLS} w-full py-1.5 text-left text-[13px] leading-[18px] font-semibold hover:bg-brand_navy/[0.04] transition-colors`}
    >
      <span
        className={`flex items-center gap-0.5 whitespace-nowrap ${open ? "font-bold" : "font-normal"}`}
      >
        <ChevronRightIcon
          className={`w-4 h-4 -ml-1 flex-shrink-0 transition-transform motion-reduce:transition-none ${
            open ? "rotate-90" : ""
          }`}
        />
        {week.label}
      </span>
      <LineFigures line={week} weighed={weighed} />
    </button>
    {open && (
      <div className="pb-1 animate-slidedown motion-reduce:animate-none">
        {week.days.map((d) => (
          <div key={d.label} className={`${WEEK_COLS} h-6 text-[12.5px] odd:bg-row_stripe`}>
            <span className="pl-3.5 whitespace-nowrap">{d.label}</span>
            <LineFigures line={d} weighed={weighed} />
          </div>
        ))}
      </div>
    )}
  </div>
);

export default WeekLine;
