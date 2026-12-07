// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useSideNames, useWeekLoad } from "../../hooks/report";

// Utils
import { figuresOf } from "../utils";

// Components
import FigureCell from "./FigureCell";

/** The five figures across the report, for the store picked or the whole group. */
const FigureStrip = () => {
  const { metric } = useItemCompsCtx();
  const { lists } = useReport();
  const load = useWeekLoad();
  const names = useSideNames();

  return (
    <div data-help="figures" className="grid grid-cols-5 divide-x divide-line_hair border-b border-line_hair bg-fill_soft flex-shrink-0">
      {figuresOf(lists, load, metric, names).map((f) => (
        <FigureCell key={f.key} figure={f} ready={load.state.now === "in"} />
      ))}
    </div>
  );
};

export default FigureStrip;
