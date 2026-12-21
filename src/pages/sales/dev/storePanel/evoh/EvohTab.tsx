// Hooks
import { usePanelSize } from "../hooks/usePanelSize";
import { useEvohWeek } from "./hooks";
import { useEvohGrid } from "./hooks/grid";

// Utils
import { MOVEMENT_FAILED } from "../utils/movement";

// Components
import AveragesCard from "./components/AveragesCard";
import EvohGrid from "./components/EvohGrid";
import EvohRail from "./components/EvohRail";
import GridSkeleton from "./components/GridSkeleton";
import SellThroughCard from "./components/SellThroughCard";
import ValueCard from "./components/ValueCard";

/**
 * Estimated value on hand for the whole store: every item the searched week
 * sold, what it received less what it sold over the 14 days ending that week,
 * at the week's cost.
 *
 * Laid out like Summary: three cards, then the grid. Always the week, whatever
 * day is picked, and the cards are the items the grid is showing. A card's
 * breakdown and a clicked item open in the same slide-out.
 */
const EvohTab = () => {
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
      className="relative overflow-hidden h-full min-h-0 flex flex-col bg-custom-white text-content"
    >
      <div
        className={`flex-1 min-h-0 flex flex-col ${short ? "gap-3 p-3" : "gap-4 p-4"} ${
          narrow ? "overflow-y-auto thin-scrollbar" : ""
        }`}
      >
        <div
          className={`flex-shrink-0 grid ${short ? "gap-3" : "gap-4"} ${
            narrow ? "grid-cols-2 [&>*:last-child]:col-span-2" : "grid-cols-3"
          }`}
        >
          <ValueCard
            totals={totals}
            short={short}
            onBreakdown={() => grid.openBreakdown("value")}
          />
          <AveragesCard
            totals={totals}
            short={short}
            onBreakdown={() => grid.openBreakdown("averages")}
          />
          <SellThroughCard
            totals={totals}
            short={short}
            onBreakdown={() => grid.openBreakdown("sellThrough")}
          />
        </div>
        <div className={narrow ? "flex-shrink-0 h-[440px]" : "flex-1 min-h-0"}>
          {ready ? <EvohGrid grid={grid} /> : <GridSkeleton step={step} steps={steps} />}
        </div>
      </div>
      {ready && <EvohRail grid={grid} rows={rows} />}
    </div>
  );
};

export default EvohTab;
