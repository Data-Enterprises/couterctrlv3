// Hooks
import { useItemCompsCtx } from "../../hooks";
import { usePeriods, useWeekLoad } from "../../hooks/report";

// Utils
import { headerDeltaPill } from "../../../../../utils/severity";
import { amount, signed1 } from "../../utils/format";
import { bothOf, changePct } from "../../utils/report";
import { rangeLabel, spanOf } from "../../utils/weeks";

// Interfaces
import type { ByPeriod, SideSums } from "../../interfaces";

// Components
import PageInfoButton from "../../../../../components-dev/PageInfoButton";
import Bar from "../../../../../components-dev/skeleton/Bar";
import ReportControls from "../../components/ReportControls";

interface StoreListHeaderProps {
  /** The whole group's totals. */
  lists: ByPeriod<SideSums>;
  onOpenSearch: () => void;
}

/** The store list's navy header: the weeks, both lists' total with its change, and the page's controls. */
const StoreListHeader = ({ lists, onOpenSearch }: StoreListHeaderProps) => {
  const { metric } = useItemCompsCtx();
  const periods = usePeriods();
  const { state } = useWeekLoad();
  const now = bothOf(lists.now, metric);
  const change =
    state.prior === "in" ? changePct(now, bothOf(lists.prior, metric)) : null;

  return (
    <div className="cc-navy-panel-header">
      <div className="flex items-center gap-2 min-h-[26px]">
        <span className="cc-navy-title text-[13px] flex-shrink-0">
          {rangeLabel(spanOf(periods.now))}
        </span>
        <div className="flex-1" />
        {state.now === "in" && (
          <>
            <span className="text-[14px] cc-navy-title">
              {amount(now, metric)}
            </span>
            {change !== null && (
              <span
                className={`text-[12px] font-semibold px-2 py-0.5 rounded-full ${headerDeltaPill(change, 1, 1, "last week", true).cls}`}
              >
                Prior {signed1(change)}%
              </span>
            )}
            {state.prior === "loading" && (
              <span className="w-[72px]">
                <Bar h={20} onNavy />
              </span>
            )}
          </>
        )}
      </div>
      <div className="flex items-center gap-2 cc-navy-header-row">
        <ReportControls onOpenSearch={onOpenSearch} />
        <div className="flex-1" />
        <PageInfoButton page="item-comps" />
      </div>
    </div>
  );
};

export default StoreListHeader;
