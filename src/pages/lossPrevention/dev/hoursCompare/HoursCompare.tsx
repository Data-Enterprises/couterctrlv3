// Hooks
import { useMemo, useState } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useCounterpartLines } from "../hooks/lines";
import { useOpenStore } from "../hooks/store";

// Redux
import { setCounterpart } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { exceptionRowsOf } from "../utils/lines";
import { HOUR_MODES, hourGroups, hourPairs, widestGapHour } from "./utils";

// Interfaces
import type { HourMode } from "./interfaces";

// Components
import CompareHead from "../../../../components-dev/compare/CompareHead";
import GroupedBars from "../../../../components-dev/compare/GroupedBars";
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import LoadingIndicator from "../../../../components-dev/loading/LoadingIndicator";
import HourReadout from "./components/HourReadout";

/**
 * The Hours tab while a counterpart is chosen, as Sales' Hourly becomes its comparison: one grouped chart, the open
 * store's bar beside the counterpart's in every hour, each graded on its own usual, Totals or Share, and the picked
 * hour's readout.
 */
const HoursCompare = () => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const { signal, week, usual, metric, threshold } = useOpenStore();
  const theirLines = useCounterpartLines();
  const [mode, setMode] = useState<HourMode>("totals");
  const [pickedHour, setPickedHour] = useState<string | null>(null);

  const pairs = useMemo(
    () =>
      hourPairs(
        { week, usual },
        { week: exceptionRowsOf(theirLines.week, ctx.typeFilter), usual: exceptionRowsOf(theirLines.usual, ctx.typeFilter) },
        metric,
        threshold,
      ),
    [week, usual, theirLines.week, theirLines.usual, ctx.typeFilter, metric, threshold],
  );
  const groups = useMemo(() => hourGroups(pairs, mode), [pairs, mode]);
  const picked = pairs.find((p) => String(p.hour) === pickedHour) ?? widestGapHour(pairs);

  const cp = ctx.counterpart;
  if (!cp) return null;

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <CompareHead
        onBack={() => dispatch(setCounterpart(null))}
        headline={
          <span className="block text-[12px] text-content/95 truncate">
            How <span className="font-semibold text-content">{signal?.label ?? ""}</span>&rsquo;s exceptions run against{" "}
            <span className="font-semibold text-content">{cp.storeName}</span>&rsquo;s, hour by hour
          </span>
        }
        right={
          <span className="inline-flex rounded-full border border-brand_line overflow-hidden flex-shrink-0">
            {HOUR_MODES.map((m) => (
              <button
                key={m.mode}
                onClick={() => setMode(m.mode)}
                className={`text-[11.5px] font-semibold px-2.5 py-1 transition-colors ${
                  mode === m.mode ? "bg-brand_navy text-custom-white" : "bg-custom-white text-content hover:bg-fill_soft"
                }`}
              >
                {m.label}
              </button>
            ))}
          </span>
        }
      />

      {theirLines.error ? (
        <div className="p-4">
          <div className="cc-notice text-[12px]">{cp.storeName}&rsquo;s exceptions could not be loaded.</div>
        </div>
      ) : theirLines.loading ? (
        <div className="relative flex-1">
          <LoadingIndicator message="Loading hours" />
        </div>
      ) : !pairs.length ? (
        <EmptyPrompt title="No exceptions" description="Neither store had exceptions this week" />
      ) : (
        <div className="flex-1 min-h-0 flex">
          <div className="flex-1 min-w-0 p-3.5 flex flex-col">
            <GroupedBars
              groups={groups}
              picked={picked ? String(picked.hour) : null}
              onPick={setPickedHour}
              mineName={signal?.label ?? "This store"}
              theirsName={cp.storeName}
            />
          </div>
          {picked && <HourReadout pair={picked} metric={metric} theirsName={cp.storeName} />}
        </div>
      )}
    </div>
  );
};

export default HoursCompare;
