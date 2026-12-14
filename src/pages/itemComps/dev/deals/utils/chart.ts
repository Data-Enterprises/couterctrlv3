// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { SIDE_STROKE } from "../../utils";
import { amount } from "../../utils/format";
import { plain } from "../../utils/readouts";
import { rangeLabel } from "../../utils/weeks";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { ChartLine, ChartWeek, Readout } from "../../interfaces";
import type { DealWeek } from "../interfaces";

/** Units on deal in the list's colour, and the rest in grey. */
export const dealLines = (side: Side): ChartLine[] => [
  { name: "On deal", fill: SIDE_FILL[side], stroke: SIDE_STROKE[side] },
  {
    name: "Not on deal",
    fill: "bg-brand_slate_2",
    stroke: "stroke-brand_slate_2",
  },
];

const priceOf = ({ price }: DealWeek) =>
  price === null ? "—" : formatCurrency2(price);

/** The open item's weeks as the chart draws them. */
export const dealChart = (weeks: DealWeek[]): ChartWeek[] =>
  weeks.map((w) => ({
    days: w.days,
    values: [w.deal, w.rest],
    under: priceOf(w),
  }));

/** What each of its weeks reads out, by the day the week ends. */
export const dealReadouts = (weeks: DealWeek[]): Record<string, Readout> =>
  Object.fromEntries(
    weeks.map((w) => [
      w.days.end,
      {
        title: rangeLabel(w.days),
        rows: [
          { label: "On deal", values: [plain(amount(w.deal, "qty"))] },
          { label: "Not on deal", values: [plain(amount(w.rest, "qty"))] },
          { label: "Average price", values: [plain(priceOf(w))] },
        ],
      },
    ]),
  );
