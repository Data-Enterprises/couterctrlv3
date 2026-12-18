// Utils
import { formatCurrency2 } from "../../../utils";
import { LW_COLOR, LY_COLOR, TY_COLOR, moveColours } from "./perfColors";

interface PairedBarsProps {
  ty: number;
  ly: number;
  /** The largest figure anywhere in the list, so every row shares one scale.
   *  Scaling each row to its own maximum would make a $200 department look the
   *  same size as a $20,000 one. */
  max: number;
  /** Tightens the row for use inside the totals card. */
  compact?: boolean;
  /** Row captions. Sales and Margins compare periods; Loss Prevention and
   *  Coupon Sales compare a week against its own baseline, which is the same
   *  picture with different words on it. */
  labels?: [string, string] | [string, string, string];
  /** How the figures read. Counts are not money, and formatting an exception
   *  tally as $363.00 is the kind of wrong that survives review. */
  format?: (n: number) => string;
  /**
   * There is no comparison period on file — draw this year alone.
   *
   * Distinct from an `ly` of 0, which is a real reading: they traded nothing.
   * Some stores have no history on the new backend at all, and drawing that
   * as a zero bar states a fact nobody measured — every row then reads as a
   * rise from nothing. Opt-in, so nothing that passes a genuine zero changes.
   */
  lyUnavailable?: boolean;
  /**
   * Last week, as a third bar under last year. Opt-in: absent, the pair draws
   * exactly as before. The TY bar's colour still grades against last year,
   * and against last week only when last year has nothing on file.
   */
  lw?: number;
  lwUnavailable?: boolean;
  /** More is worse (Loss Prevention): the TY bar is red above its baseline. */
  higherIsWorse?: boolean;
}

/**
 * This year against last year, as two bars on a shared scale.
 *
 * The TY bar is green when it is at or above last year and red when it is
 * below. The LY bar stays neutral: it is the thing being measured against, not
 * a competitor, and colouring it too would put two verdicts on one row.
 *
 * Both the length and the dimming animate, so tapping a day or swiping a lens
 * redistributes the list in front of you instead of cutting to a new
 * arrangement — and when a tap flips which side is longer, the emphasis
 * cross-fades rather than snapping. Rows are keyed by store, cashier or
 * product, so those nodes survive the change and have something to animate;
 * switching tabs replaces them outright and lands without motion, which is
 * right, because that is a new list rather than this one changing.
 * Nothing is dimmed any more. The shorter bar used to step back to say which
 * of the pair was smaller, which the two lengths already said; now that hue
 * carries the comparison, both bars read at full strength.
 *
 * Replaces the half-donut the legacy Sales view used. That ring split its
 * circumference between the two years, which makes the whole ring TY + LY —
 * a quantity that means nothing. Two bars compare the values directly, and
 * fit in a row rather than needing half a screen each.
 */
const PairedBars = ({
  ty,
  ly,
  max,
  compact = false,
  labels = ["TY", "LY"],
  format = formatCurrency2,
  lyUnavailable = false,
  lw,
  lwUnavailable = false,
  higherIsWorse = false,
}: PairedBarsProps) => {
  const safeMax = max > 0 ? max : 1;
  // Graded against last year, falling back to last week when last year has
  // nothing to compare: no history, or a zero. The zero case matters once a
  // last-week bar is drawn: the change figure beside it already falls back
  // (`gradedChangePct`), and a row that sold $1.69 last week and nothing this
  // week read "-100%" in red over a green "not below last year's $0" bar.
  // Without a last-week bar a zero last year is still a real reading (a rise
  // from nothing), as it always was. No comparison at all is not a rise: with
  // nothing to be above, the bar stays the neutral blue.
  const lwUsable = lw !== undefined && !lwUnavailable;
  const against =
    !lyUnavailable && (ly > 0 || !lwUsable)
      ? ly
      : lwUsable
        ? lw
        : null;
  const { rise, fall } = moveColours(higherIsWorse);
  const tyColour =
    against === null ? TY_COLOR : ty >= against ? rise : fall;

  const bar = (label: string, value: number, colour: string) => (
    <div className="flex items-center gap-2">
      <span className="w-5 flex-none font-mono text-[9.5px] font-semibold tracking-wider text-content/95">
        {label}
      </span>
      <span
        className={`flex-1 overflow-hidden rounded-[3px] bg-bkg ${compact ? "h-2.5" : "h-3"}`}
      >
        {/* Scaled, not widthed.
         *
         * The visual is identical, but `transform` runs on the compositor
         * while `width` runs layout on every frame. That matters here and not
         * on the day chart: tapping a day changes `max`, so every bar in a
         * hundred-row list moves at once — two hundred layout invalidations a
         * frame on the phones least able to afford them.
         *
         * The 1% floor is the old `width` floor: a row that rang nothing still
         * shows a sliver, so an empty row reads as empty rather than missing.
         */}
        <span
          className="block h-full w-full origin-left rounded-[3px] transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none"
          style={{
            transform: `scaleX(${Math.max(value / safeMax, 0.01)})`,
            background: colour,
          }}
        />
      </span>
      <span className="min-w-[76px] flex-none text-right text-[12.5px] font-bold text-content">
        {format(value)}
      </span>
    </div>
  );

  const missing = (label: string) => (
    <div className="flex items-center gap-2">
      <span className="w-5 flex-none font-mono text-[9.5px] font-semibold tracking-wider text-content/95">
        {label}
      </span>
      <span className="flex-1 text-[11px] text-content/95">
        no history on file
      </span>
    </div>
  );

  return (
    <div className="flex flex-col gap-1.5">
      {bar(labels[0], ty, tyColour)}
      {lyUnavailable ? missing(labels[1]) : bar(labels[1], ly, LY_COLOR)}
      {lw !== undefined &&
        (lwUnavailable
          ? missing(labels[2] ?? "LW")
          : bar(labels[2] ?? "LW", lw, LW_COLOR))}
    </div>
  );
};

export default PairedBars;
