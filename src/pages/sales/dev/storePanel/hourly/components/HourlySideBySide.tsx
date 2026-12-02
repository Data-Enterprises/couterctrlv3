// Hooks
import { useMemo } from "react";
import { useSalesCtx, useSalesState } from "../../../hooks";
import { useCounterpartHours } from "../hooks";

// Utils
import { sideBySideRows } from "../utils";

// Interfaces
import type { HourWords } from "../../../../../../components-dev/compare/hours/interfaces";

// Components
import HoursCompareView from "../../../../../../components-dev/compare/hours/HoursCompareView";
import LoadingIndicator from "../../../../../../components-dev/loading/LoadingIndicator";
import PageInfoButton from "../../../../../../components-dev/PageInfoButton";

interface HourlySideBySideProps {
  openStoreName: string;
  openStoreNumber: string;
  compareStoreId: number;
  /** Co-located stores share a storeid, so the rows have to be narrowed by
   *  number as well. */
  compareStoreNumber: string;
  compareStoreName: string;
  twStart: string;
  twEnd: string;
  lwStart: string;
  lwEnd: string;
  lyStart: string;
  lyEnd: string;
  /**
   * The exact days last week and last year that correspond to this week's.
   *
   * The open store's hourly in the slice is already narrowed to these, because
   * the LY range is widened around holidays and the data itself is fragmented.
   * The counterpart has to be narrowed to the SAME set or the LW and LY
   * columns compare a filtered series against an unfiltered one — every
   * figure plausible, every one wrong.
   */
  lwWeekDates: string[];
  lyWeekDates: string[];
  onBack: () => void;
}

/**
 * Two stores' trading day, hour by hour, on the shared Hours compare: net sales (or units) each against its last
 * week, Money or Mix. It answers WHEN two stores diverge; there is no way into the item investigation from here,
 * because an hour does not name a department.
 */
const HourlySideBySide = ({
  openStoreName,
  openStoreNumber,
  compareStoreId,
  compareStoreNumber,
  compareStoreName,
  twStart,
  twEnd,
  lwStart,
  lwEnd,
  lyStart,
  lyEnd,
  lwWeekDates,
  lyWeekDates,
  onBack,
}: HourlySideBySideProps) => {
  const { gradingMetric } = useSalesCtx();
  // The open store's weeks are already here — the panel fetched them for its
  // own Hourly tab, which is why only the counterpart is asked for.
  const { hourlySales, hourlySalesLastWeek } = useSalesState();
  const { theirs, failed } = useCounterpartHours({
    compareStoreId,
    compareStoreNumber,
    twStart,
    twEnd,
    lwStart,
    lwEnd,
    lyStart,
    lyEnd,
    lwWeekDates,
    lyWeekDates,
  });
  const isQty = gradingMetric === "qty";

  const rows = useMemo(
    () => (theirs ? sideBySideRows({ tw: hourlySales, lw: hourlySalesLastWeek }, theirs, gradingMetric) : []),
    [theirs, hourlySales, hourlySalesLastWeek, gradingMetric],
  );
  const words = useMemo<HourWords>(
    () => ({
      metricName: isQty ? "Units" : "Net sales",
      usualWord: "last week",
      better: "more",
      unit: isQty ? "count" : "money",
      mineShort: openStoreNumber,
      theirsShort: compareStoreNumber,
    }),
    [isQty, openStoreNumber, compareStoreNumber],
  );

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {failed ? (
        <div className="flex-1 flex items-center justify-center px-4 text-center text-[12.5px] text-content/95">
          That store&rsquo;s hours could not be loaded.
        </div>
      ) : !theirs ? (
        <div className="relative flex-1">
          <LoadingIndicator message="Loading hours" />
        </div>
      ) : (
        <HoursCompareView
          rows={rows}
          mineName={openStoreName}
          theirsName={compareStoreName}
          words={words}
          headTail={isQty ? "in units" : "in net sales"}
          modeLabels={{ totals: "Money", share: "Mix" }}
          info={<PageInfoButton page="sales" variant="light" title="How two stores are compared" className="flex-shrink-0 -my-1" />}
          footNote="Hours say when the two stores diverge. For what, use Sub depts: the item investigation is scoped to a department."
          onBack={onBack}
        />
      )}
    </div>
  );
};

export default HourlySideBySide;
