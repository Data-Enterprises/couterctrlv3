// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useWeekLoad } from "../../hooks/report";

// Utils
import { valueOf } from "../../utils/report";
import { WEEK_COLS } from "../utils";

// Components
import WeekCard from "./WeekCard";

/** A card for each week, oldest first, all on one scale from zero. */
const WeekCards = () => {
  const { weeks, metric } = useItemCompsCtx();
  const report = useReport();
  const { state } = useWeekLoad();
  const top = Math.max(1, ...report.weeks.flatMap((w) => [valueOf(w.now.A, metric), valueOf(w.now.B, metric)]));

  return (
    <div data-help="week-cards" className={`grid ${WEEK_COLS[weeks]} gap-2 px-4 py-2.5 border-b border-line_hair flex-shrink-0`}>
      {report.weeks.map((w) => (
        <WeekCard key={w.days.end} week={w} top={top} hasLy={state.ly === "in"} />
      ))}
    </div>
  );
};

export default WeekCards;
