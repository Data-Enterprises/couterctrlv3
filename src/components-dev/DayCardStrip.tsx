// Utils
import { getHolidayName } from "../utils/holidays";
import { formatPct } from "../utils/severity";

// Interfaces
import type { DayCardEntry } from "./interfaces";

// Components
import { StarIcon } from "@heroicons/react/20/solid";

interface DayCardStripProps {
  days: DayCardEntry[];
  /** The all-week figure shown on the leading card. */
  weekValue: string;
  weekDelta: number | null;
  /** "" means all week. */
  selected: string;
  onSelect: (iso: string) => void;
  /** Basis for the all-week card's delta, same contract as DayCardEntry. */
  weekDeltaBasis?: string;
  higherIsWorse?: boolean;
  /** Three rows instead of four: the short day and the date on one line ("MON 11/16"). */
  dayOnDateLine?: boolean;
}

/**
 * The day-of-week card strip used across the Performance pages — an "All Week"
 * card followed by one card per day, on a gray tray.
 *
 * Purely presentational: each page computes its own metric and its own
 * comparison, then hands over display strings. That keeps one visual
 * definition of the pattern while letting Sales compare margin, LP compare
 * exception counts, and Coupon Sales compare the average coupon, none of which
 * reduce to a shared row shape.
 *
 * `higherIsWorse` flips the colour without flipping the arrow: LP and Coupon
 * Sales want a rise painted red, but the arrow should still point the way the
 * number actually moved.
 */
const DayCardStrip = ({
  days,
  weekValue,
  weekDelta,
  selected,
  onSelect,
  weekDeltaBasis,
  higherIsWorse = true,
  dayOnDateLine = false,
}: DayCardStripProps) => {
  if (days.length === 0) return null;

  const deltaClass = (delta: number | null) => {
    if (delta === null) return "text-content";
    const bad = higherIsWorse ? delta > 0 : delta < 0;
    return bad ? "text-severity_critical_text" : "text-severity_healthy_text";
  };

  const deltaText = (delta: number | null, basis?: string) =>
    delta === null
      ? "—"
      : `${delta > 0 ? "▲" : "▼"} ${formatPct(delta)}${basis ? ` ${basis}` : ""}`;

  const md = (iso: string) => {
    const d = new Date(iso + "T12:00:00");
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };
  const weekRange = `${md(days[0].iso)} – ${md(days[days.length - 1].iso)}`;

  return (
    <div className="flex-shrink-0 flex gap-1.5 p-1.5 border-b border-line_hair bg-fill_soft">
      {/* All week card */}
      <button
        onClick={() => onSelect("")}
        className={`flex flex-col rounded-md overflow-hidden flex-[1.3] border transition-colors ${
          selected === ""
            ? "border-brand_navy ring-2 ring-brand_navy/30"
            : "border-line_field hover:border-line_strong"
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-0.5 py-2 px-1 bg-custom-white">
          {dayOnDateLine ? (
            <div className="flex items-baseline gap-1.5 leading-none">
              <span className="text-[9px] cc-caps-strong">All Week</span>
              <span className="text-[12px] font-bold text-content">{weekRange}</span>
            </div>
          ) : (
            <>
              <div className="text-[9px] cc-caps-strong">
                All Week
              </div>
              <div className="text-[12px] font-bold text-content leading-none">
                {weekRange}
              </div>
            </>
          )}
          <div className="text-[12px] font-bold text-content mt-1">{weekValue}</div>
          <div className={`text-[11px] font-semibold ${deltaClass(weekDelta)}`}>
            {deltaText(weekDelta, weekDeltaBasis)}
          </div>
        </div>
      </button>

      {days.map(({ iso, value, delta, deltaTitle, basis, label, subLabel, valueNote }) => {
        const date = new Date(iso + "T12:00:00");
        const holidayName = getHolidayName(iso);
        const isSelected = selected === iso;
        return (
          <button
            key={iso}
            onClick={() => onSelect(isSelected ? "" : iso)}
            className={`relative flex flex-col rounded-md overflow-hidden flex-1 border transition-colors ${
              isSelected
                ? "border-brand_navy ring-2 ring-brand_navy/30"
                : "border-line_field hover:border-line_strong"
            }`}
          >
            {holidayName && (
              <span title={holidayName} className="absolute top-1 right-1 z-10">
                <StarIcon className="w-2.5 h-2.5 text-amber-500" />
              </span>
            )}
            <div className="flex flex-col items-center justify-center gap-0.5 py-2 px-1 bg-custom-white">
              {dayOnDateLine ? (
                <div className="flex items-baseline gap-1.5 leading-none">
                  <span className="text-[9px] cc-caps-strong">
                    {label ?? date.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                  <span className="text-[12px] font-bold text-content">{subLabel ?? md(iso)}</span>
                </div>
              ) : (
                <>
                  <div className="text-[9px] cc-caps-strong">
                    {label ?? date.toLocaleDateString("en-US", { weekday: "long" })}
                  </div>
                  <div className="text-[12px] font-bold text-content leading-none">
                    {subLabel ?? md(iso)}
                  </div>
                </>
              )}
              <div className="text-[12px] font-bold text-content mt-1">
                {value}
                {valueNote && (
                  <span className="ml-1 text-[8.5px] font-bold uppercase tracking-wide text-content/95">
                    {valueNote}
                  </span>
                )}
              </div>
              <div
                className={`text-[11px] font-semibold ${deltaClass(delta)}`}
                title={deltaTitle}
              >
                {deltaText(delta, basis)}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default DayCardStrip;
