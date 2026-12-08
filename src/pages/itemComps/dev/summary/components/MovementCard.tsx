// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useWeekLoad } from "../../hooks/report";

// Utils
import { CARD } from "../../utils";
import { WEEKS } from "../../utils/weeks";
import { tallest } from "../utils";

// Components
import CardHead from "./CardHead";
import MoveFacts from "./MoveFacts";
import WeekHalf from "./WeekHalf";
import WeeksSkeleton from "./WeeksSkeleton";

/**
 * Movement's answer, across the second row: what moved most on the left, behind a
 * navy divider as in Sales, and both periods week by week on one scale.
 */
const MovementCard = () => {
  const { metric } = useItemCompsCtx();
  const report = useReport();
  const { state, held, total } = useWeekLoad();
  const waiting = state.now === "loading" || state.prior === "loading";
  const most = tallest(report, metric);

  return (
    <section
      aria-label="Movement"
      className={`col-span-3 min-w-0 flex text-content ${CARD}`}
    >
      <aside className="flex-none w-[250px] my-2.5 px-3.5 border-r-2 border-brand_navy/85 flex flex-col">
        <CardHead
          title="Movement"
          note={
            waiting
              ? `${held} of ${total} weeks in`
              : metric === "qty"
                ? "units"
                : "net sales"
          }
          tab="movement"
        />
        <MoveFacts />
      </aside>
      <div className="flex-1 min-w-0 min-h-[140px] flex gap-5 px-3.5 pt-2.5 pb-2 text-[11px]">
        {waiting ? (
          <WeeksSkeleton />
        ) : (
          <>
            {state.prior === "in" && (
              <WeekHalf
                label={`Prior ${WEEKS} weeks`}
                weeks={report.weeks.prior}
                most={most}
              />
            )}
            <WeekHalf
              label={`Last ${WEEKS} weeks`}
              weeks={report.weeks.now}
              most={most}
            />
          </>
        )}
      </div>
    </section>
  );
};

export default MovementCard;
