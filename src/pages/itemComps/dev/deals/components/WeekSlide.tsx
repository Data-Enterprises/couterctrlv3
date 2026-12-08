// Hooks
import { useWeekLoad } from "../../hooks/report";

// Utils
import { NEUTRAL_BAR } from "../../utils";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { ByPeriod } from "../../interfaces";
import type { DealWeek } from "../interfaces";

// Components
import SideDot from "../../components/SideDot";
import WeekColumn from "./WeekColumn";

interface WeekSlideProps {
  weeks: ByPeriod<DealWeek[]>;
  side: Side;
}

/** The item's units week by week, the weeks before and then these, so what the deal did shows against a normal week. */
const WeekSlide = ({ weeks, side }: WeekSlideProps) => {
  const { state } = useWeekLoad();
  const halves = [
    ...(state.prior === "in"
      ? [{ label: `Prior ${WEEKS} weeks`, weeks: weeks.prior }]
      : []),
    { label: `Last ${WEEKS} weeks`, weeks: weeks.now },
  ];
  const most = Math.max(
    ...halves.flatMap((h) => h.weeks.map((w) => w.deal + w.rest)),
  );

  return (
    <div className="flex-1 min-h-[150px] flex flex-col text-[12px]">
      <div className="flex items-center gap-4 pb-2">
        <span className="flex items-center gap-1.5">
          <SideDot side={side} small />
          On deal
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${NEUTRAL_BAR}`} />
          Not on deal
        </span>
        <span className="flex-1 truncate text-right">
          {state.prior === "in"
            ? "units | average price paid"
            : state.prior === "loading"
              ? `Loading the prior ${WEEKS} weeks`
              : `The prior ${WEEKS} weeks didn't load`}
        </span>
      </div>
      <div className="flex-1 min-h-0 flex gap-5">
        {halves.map((h) => (
          <div
            key={h.label}
            className="flex-1 min-w-0 flex flex-col text-center"
          >
            <div className="flex-1 min-h-0 grid grid-cols-4">
              {h.weeks.map((w) => (
                <WeekColumn key={w.days.end} week={w} most={most} side={side} />
              ))}
            </div>
            <p className="pt-1 cc-caps text-[11px]">{h.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeekSlide;
