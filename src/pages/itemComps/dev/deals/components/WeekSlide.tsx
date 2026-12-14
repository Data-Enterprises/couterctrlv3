// Hooks
import { useWeekLoad } from "../../hooks/report";

// Utils
import { amount, endAmount, tickAmount } from "../../utils/format";
import { WEEKS } from "../../utils/weeks";
import { dealChart, dealLines, dealReadouts } from "../utils/chart";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { ByPeriod } from "../../interfaces";
import type { DealWeek } from "../interfaces";

// Components
import WeekLines from "../../components/WeekLines";

interface WeekSlideProps {
  weeks: ByPeriod<DealWeek[]>;
  side: Side;
}

/** The item's units week by week, on deal and not, with the average price paid under each, so what the deal did shows against the weeks before. */
const WeekSlide = ({ weeks, side }: WeekSlideProps) => {
  const { prior } = useWeekLoad().state;
  return (
    <div className="flex-1 min-h-[220px] flex flex-col">
      <WeekLines
        lines={dealLines(side)}
        weeks={{ now: dealChart(weeks.now), prior: dealChart(weeks.prior) }}
        prior={prior}
        readouts={dealReadouts([...weeks.prior, ...weeks.now])}
        show={(v) => amount(v, "qty")}
        tick={(v) => tickAmount(v, "qty")}
        end={(v) => endAmount(v, "qty")}
        note={
          prior === "in"
            ? "units | average price paid"
            : prior === "loading"
              ? `Loading the prior ${WEEKS} weeks`
              : `The prior ${WEEKS} weeks didn't load`
        }
      />
    </div>
  );
};

export default WeekSlide;
