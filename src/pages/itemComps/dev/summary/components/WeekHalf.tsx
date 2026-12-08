// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useWeekReadouts } from "../../hooks/report";

// Utils
import { amount, shortAmount } from "../../utils/format";
import { weekPairs } from "../../utils/report";

// Interfaces
import type { WeekSums } from "../../interfaces";

// Components
import WeekColumns from "../../components/WeekColumns";

interface WeekHalfProps {
  label: string;
  weeks: WeekSums[];
  /** The top of the scale both halves share. */
  most: number;
}

/** One period's weeks, with its name under them. */
const WeekHalf = ({ label, weeks, most }: WeekHalfProps) => {
  const { metric } = useItemCompsCtx();
  const readouts = useWeekReadouts();
  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <WeekColumns
        weeks={weekPairs(weeks, metric)}
        what={metric === "qty" ? "units" : "net sales"}
        readouts={readouts}
        top={most}
        show={(v) => amount(v, metric)}
        short={(v) => shortAmount(v, metric)}
      />
      <p className="pt-0.5 text-center cc-caps">{label}</p>
    </div>
  );
};

export default WeekHalf;
