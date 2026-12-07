// Utils
import { formatBigNumber } from "../../../../utils";

// Interfaces
import type { LpMetric } from "../../../../features/dev/devLossPreventionSlice";

/** A gap's pill: red when the open store is worse, green when it is better; direction only, never a grade. */
export const gapTone = (gap: number | null): string =>
  gap === null || gap === 0
    ? "bg-fill_muted text-content/95"
    : gap > 0
      ? "bg-delta_negative_bg text-delta_negative_text"
      : "bg-delta_positive_bg text-delta_positive_text";

/** A gap in points on "vs usual": "+216.99 pts". */
export const pctGapText = (gap: number | null): string =>
  gap === null ? "—" : `${gap > 0 ? "+" : gap < 0 ? "−" : ""}${formatBigNumber(Number(Math.abs(gap).toFixed(2)), 2)} pts`;

/** A gap in the exception rate: points of sales on Amount, per 1,000 sold on Qty. */
export const rateGapText = (gap: number | null, metric: LpMetric): string => {
  if (gap === null) return "—";
  const sign = gap > 0 ? "+" : gap < 0 ? "−" : "";
  return metric === "amount" ? `${sign}${Math.abs(gap).toFixed(2)} pts` : `${sign}${Math.abs(gap).toFixed(1)} per 1k`;
};
