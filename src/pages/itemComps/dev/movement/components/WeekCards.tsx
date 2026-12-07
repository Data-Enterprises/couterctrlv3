// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport } from "../../hooks/report";

// Utils
import { valueOf } from "../../utils/report";

// Components
import WeekCard from "./WeekCard";

/** A card for each week, oldest first, all on one scale from zero. */
const WeekCards = () => {
  const { metric } = useItemCompsCtx();
  const report = useReport();
  const top = Math.max(1, ...report.weeks.flatMap((w) => [valueOf(w.now.A, metric), valueOf(w.now.B, metric)]));

  return (
    <div data-help="week-cards" className="grid grid-cols-4 gap-2 px-4 py-2.5 border-b border-line_hair flex-shrink-0">
      {report.weeks.map((w) => (
        <WeekCard key={w.days.end} week={w} top={top} />
      ))}
    </div>
  );
};

export default WeekCards;
