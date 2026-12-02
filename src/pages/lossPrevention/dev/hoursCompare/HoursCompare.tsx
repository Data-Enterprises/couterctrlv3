// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useCounterpartLines } from "../hooks/lines";
import { useOpenStore } from "../hooks/store";

// Redux
import { setCounterpart } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { exceptionRowsOf } from "../utils/lines";
import { hourCompareRows, hourPairs, hourTypeBreakdown } from "./utils";

// Interfaces
import type { HourWords } from "../../../../components-dev/compare/hours/interfaces";

// Components
import HoursCompareView from "../../../../components-dev/compare/hours/HoursCompareView";
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import LoadingIndicator from "../../../../components-dev/loading/LoadingIndicator";
import PageInfoButton from "../../../../components-dev/PageInfoButton";
import TypePicker from "../components/TypePicker";

/**
 * The Hours tab while a counterpart is chosen, as Sales' Hourly becomes its comparison: the shared Hours compare
 * on exceptions, each store against its usual, narrowed by the page's exception type, with the picked hour broken down by type.
 */
const HoursCompare = () => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const { signal, week, usual, metric, threshold } = useOpenStore();
  const theirLines = useCounterpartLines();
  const cp = ctx.counterpart;

  const theirWeek = useMemo(() => exceptionRowsOf(theirLines.week, ctx.typeFilter), [theirLines.week, ctx.typeFilter]);
  const theirUsual = useMemo(() => exceptionRowsOf(theirLines.usual, ctx.typeFilter), [theirLines.usual, ctx.typeFilter]);
  const rows = useMemo(
    () => hourCompareRows(hourPairs({ week, usual }, { week: theirWeek, usual: theirUsual }, metric, threshold)),
    [week, usual, theirWeek, theirUsual, metric, threshold],
  );
  const words = useMemo<HourWords>(
    () => ({
      metricName: "Exceptions",
      usualWord: "usual",
      better: "less",
      unit: metric === "qty" ? "count" : "money",
      mineShort: ctx.selectedStoreNumber,
      theirsShort: cp?.storeNumber ?? "",
    }),
    [metric, ctx.selectedStoreNumber, cp?.storeNumber],
  );

  if (!cp) return null;

  return theirLines.error ? (
    <div className="p-4">
      <div className="cc-notice text-[12px]">{cp.storeName}&rsquo;s exceptions could not be loaded.</div>
    </div>
  ) : theirLines.loading ? (
    <div className="relative flex-1">
      <LoadingIndicator message="Loading hours" />
    </div>
  ) : !rows.length ? (
    <EmptyPrompt title="No exceptions" description="Neither store had exceptions this week" />
  ) : (
    <HoursCompareView
      rows={rows}
      mineName={signal?.label ?? "This store"}
      theirsName={cp.storeName}
      words={words}
      headTail="in exceptions"
      modeLabels={{ totals: "Totals", share: "Share" }}
      filter={<TypePicker />}
      info={<PageInfoButton page="loss-prevention" variant="light" title="How two stores are compared" className="flex-shrink-0 -my-1" />}
      action={
        <button
          disabled
          title="LP Investigate is built next"
          className="cc-btn-primary text-[12px] font-bold whitespace-nowrap disabled:cursor-not-allowed"
        >
          Investigate this hour
        </button>
      }
      breakdownOf={(hour) => hourTypeBreakdown(week, theirWeek, hour, metric)}
      footNote="Hours say when the two stores diverge. For what, open Types."
      onBack={() => dispatch(setCounterpart(null))}
    />
  );
};

export default HoursCompare;
