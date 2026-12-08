// Hooks
import { useMemo } from "react";
import { useItemCompsCtx } from "../../hooks";
import { usePeriods } from "../../hooks/report";

// Utils
import { dealStores, dealWeeks } from "../utils/detail";

// Interfaces
import type { ByPeriod } from "../../interfaces";
import type { DealStore, DealWeek } from "../interfaces";

/** The open item by week, in both periods, and by store. `stores` is null unless a whole group is showing. */
export const useDealDetail = (
  code: string,
): { weeks: ByPeriod<DealWeek[]>; stores: DealStore[] | null } => {
  const { weekRows, store, searched } = useItemCompsCtx();
  const periods = usePeriods();
  const wholeGroup = !!searched?.group && !store;

  const weeks = useMemo(
    () => ({
      now: dealWeeks(weekRows, periods.now, code, store),
      prior: dealWeeks(weekRows, periods.prior, code, store),
    }),
    [weekRows, periods, code, store],
  );
  const stores = useMemo(
    () =>
      wholeGroup
        ? dealStores(
            periods.now.flatMap((d) => weekRows[d.end]?.rows ?? []),
            code,
          )
        : null,
    [wholeGroup, weekRows, periods, code],
  );
  return { weeks, stores };
};
