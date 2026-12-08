// Utils
import { formatCurrency2 } from "../../../../utils";
import { SIDES } from ".";
import { amount, changeIn } from "./format";
import { bothOf, changePct, valueOf } from "./report";
import { rangeLabel } from "./weeks";

// Interfaces
import type { CompMetric } from "../../../../interfaces/itemComps";
import type { Change, Readout, Sum, WeekSums } from "../interfaces";

/** Text with no direction. */
export const plain = (text: string): Change => ({ text, up: null });

/** Each week's readout, by the day it ends: both lists' sales and units, the price they averaged, their part of the week, and the change on the week before. `weeks` run in order. */
export const weekReadouts = (
  weeks: WeekSums[],
  metric: CompMetric,
): Record<string, Readout> =>
  Object.fromEntries(
    weeks.map(({ days, sums }, i) => {
      const before = weeks[i - 1]?.sums;
      const total = bothOf(sums, metric);
      const row = (
        label: string,
        of: (sum: Sum, was: Sum | undefined) => Change,
      ) => ({
        label,
        values: SIDES.map((s) => of(sums[s], before?.[s])),
      });
      const readout: Readout = {
        title: rangeLabel(days),
        pair: true,
        rows: [
          row("Net sales", (s) => plain(amount(s.sales, "sales"))),
          row("Units", (s) => plain(amount(s.units, "qty"))),
          row("Avg price", (s) =>
            plain(s.units > 0 ? formatCurrency2(s.sales / s.units) : "—"),
          ),
          row("Share of both lists", (s) =>
            plain(
              total > 0
                ? `${((valueOf(s, metric) / total) * 100).toFixed(1)}%`
                : "—",
            ),
          ),
          row("Vs week before", (s, was) => {
            const change = was
              ? changePct(valueOf(s, metric), valueOf(was, metric))
              : null;
            return change === null ? plain("—") : changeIn(change, "%");
          }),
        ],
      };
      return [days.end, readout];
    }),
  );
