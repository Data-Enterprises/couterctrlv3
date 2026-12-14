// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useWeekLoad } from "../../hooks/report";

// Utils
import { CARD } from "../../utils";
import { WEEKS } from "../../utils/weeks";
import { tallest } from "../utils";

// Components
import CardHead from "./CardHead";
import HalfSkeleton from "./HalfSkeleton";
import MoveFacts from "./MoveFacts";
import WeekHalf from "./WeekHalf";

/**
 * Movement's answer, across the second row: what moved most on the left, behind a
 * navy divider as in Sales, and both periods week by week on one scale. The last weeks
 * are drawn as soon as they are in, beside grey columns for the ones before.
 */
const MovementCard = () => {
  const { metric } = useItemCompsCtx();
  const { weeks } = useReport();
  const { state, held, total } = useWeekLoad();
  const most = tallest(
    [...weeks.now, ...(state.prior === "in" ? weeks.prior : [])],
    metric,
  );
  const halves = [
    { key: "prior" as const, label: `Prior ${WEEKS} weeks` },
    { key: "now" as const, label: `Last ${WEEKS} weeks` },
  ];

  return (
    <section
      aria-label="Movement"
      className={`col-span-3 min-w-0 flex text-content ${CARD}`}
    >
      <aside className="flex-none w-[250px] my-2.5 px-3.5 border-r-2 border-brand_navy/85 flex flex-col">
        <CardHead
          title="Movement"
          note={
            state.now === "loading"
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
        {halves.map(({ key, label }) =>
          state.now === "loading" || state[key] === "loading" ? (
            <HalfSkeleton key={key} label={label} weeks={weeks[key]} />
          ) : (
            state[key] === "in" && (
              <WeekHalf
                key={key}
                label={label}
                weeks={weeks[key]}
                most={most}
              />
            )
          ),
        )}
      </div>
    </section>
  );
};

export default MovementCard;
