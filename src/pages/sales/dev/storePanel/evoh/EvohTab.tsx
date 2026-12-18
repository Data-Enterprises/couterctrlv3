// Hooks
import { useWeekWindow } from "../hooks";
import { usePanelSize } from "../hooks/usePanelSize";
import { useEvohWeek } from "./hooks";
import { useEvohGrid } from "./hooks/grid";

// Utils
import { fmtRangeLabel } from "../../../../../utils/dateLabels";
import { MOVEMENT_FAILED, movementStart } from "../utils/movement";
import { itemCount } from "./utils/format";

// Components
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";
import AddsUpCard from "./components/AddsUpCard";
import EvohGrid from "./components/EvohGrid";
import EvohKpis from "./components/EvohKpis";
import GridSkeleton from "./components/GridSkeleton";
import SideCards from "./components/SideCards";

/**
 * Estimated value on hand for the whole store: every item the searched week
 * sold, what it received less what it sold over the 14 days ending that week,
 * at the week's cost.
 *
 * Always the week, whatever day is picked. The KPIs, How it adds up and the
 * averages are the items the grid is showing.
 */
const EvohTab = () => {
  const { twStart, twEnd } = useWeekWindow();
  const { status, rows, step, steps, retry } = useEvohWeek();
  const grid = useEvohGrid(rows);
  const { ref, narrow, short } = usePanelSize(780, 640);
  const ready = status === "ready";
  const totals = ready ? grid.totals : null;

  if (status === "error")
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 text-[13px] text-content">
        <p role="alert">{MOVEMENT_FAILED}</p>
        <button onClick={retry} className="cc-btn-primary text-[12px]">
          Retry
        </button>
      </div>
    );

  return (
    <div
      ref={ref}
      aria-busy={!ready}
      className="h-full min-h-0 flex flex-col bg-custom-white text-content"
    >
      <div className="flex-shrink-0 flex items-center gap-3 px-4 min-h-[32px] text-[12px]">
        <span className="flex-shrink-0 font-semibold">Items sold {fmtRangeLabel(twStart, twEnd)}</span>
        <span className="truncate">
          Received and sold over 14 days, {fmtRangeLabel(movementStart(twEnd), twEnd)}
        </span>
        <div className="ml-auto flex-shrink-0 tabular-nums">
          {ready ? (
            <>
              <span className="font-semibold">{grid.scope}</span> |{" "}
              {grid.shown.length.toLocaleString("en-US")} of {itemCount(rows.length)}
            </>
          ) : (
            <SkeletonStatus
              label="Reading the last 14 days"
              progress={`Reading the last 14 days | ${step} of ${steps}`}
            />
          )}
        </div>
      </div>

      <EvohKpis totals={totals} />

      <div
        className={`flex-1 min-h-0 flex ${short ? "gap-3 p-3" : "gap-4 p-4"} ${
          narrow ? "flex-col overflow-y-auto thin-scrollbar" : ""
        }`}
      >
        {/* The padding leaves room for the cards' shadows where it scrolls. */}
        <div
          className={
            narrow
              ? "flex-shrink-0 grid grid-cols-2 items-start gap-4"
              : `w-[calc(27%+16px)] min-w-[266px] max-w-[336px] -m-2 p-2 flex-shrink-0 flex flex-col overflow-y-auto thin-scrollbar ${
                  short ? "gap-3" : "gap-4"
                }`
          }
        >
          <AddsUpCard totals={totals} short={short} />
          <SideCards
            averages={totals?.averages ?? null}
            bands={ready ? grid.bands : null}
            pick={grid.pick}
            onPick={grid.setPick}
            short={short}
          />
        </div>
        <div className={`flex-1 min-w-0 ${narrow ? "min-h-[440px]" : "min-h-0"}`}>
          {ready ? <EvohGrid grid={grid} /> : <GridSkeleton />}
        </div>
      </div>
    </div>
  );
};

export default EvohTab;
